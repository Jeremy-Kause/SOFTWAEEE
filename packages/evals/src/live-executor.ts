// Pelaksana evaluasi langsung terhadap @buywaee/agent + Gemini + Neon, atau aplikasi ter-deploy via HTTP.
import { buildSystemPrompt, createGemini, streamAgent } from "@buywaee/agent";
import type { Plan } from "@buywaee/contracts";
import { AppError, createBundle, createRepairs, getPlan, payPlan } from "@buywaee/core";
import { db } from "@buywaee/db";
import type { ModelMessage } from "ai";
import type { DbMutation } from "../scenarios/types";
import type { ApiTurnResult, EvalExecutor } from "./types";

type LocalOptions = {
  allowDbMutation?: boolean;
};

const DEMO1_EMAIL = "demo1@travelwaee.test";
const DEMO2_EMAIL = "demo2@travelwaee.test";

async function findDemoUserIds() {
  const [u1, u2] = await Promise.all([
    db.user.findUnique({ where: { email: DEMO1_EMAIL }, select: { id: true } }),
    db.user.findUnique({ where: { email: DEMO2_EMAIL }, select: { id: true } }),
  ]);
  if (!u1 || !u2) throw new Error("Akun demo1/demo2 tidak ditemukan. Jalankan db:seed lebih dulu.");
  return { userId: u1.id, otherUserId: u2.id };
}

async function createSeededDisruptedPlan(userId: string, type: "CANCELED" | "DELAYED", delayMinutes: number | null) {
  const bundle = await createBundle(userId, {
    from: "jakarta",
    to: "yogyakarta",
    startDate: "2027-02-05",
    endDate: "2027-02-07",
    adults: 2,
    childAges: [8, 5],
    budget: 6_000_000,
    modes: ["TRAIN"],
    hotelArea: "Malioboro",
  });
  const active = await payPlan(userId, bundle.id, {
    expectedTotal: bundle.total,
    pin: "123456",
    passengers: [
      { fullName: "Rina Wulandari", age: 34 },
      { fullName: "Budi Santoso", age: 36 },
      { fullName: "Dimas Santoso", age: 8 },
      { fullName: "Sari Santoso", age: 5 },
    ],
  });
  const outbound = active.items[0];
  await db.$transaction(async (tx) => {
    await tx.plan.update({ where: { id: active.id }, data: { status: "DISRUPTED" } });
    await tx.planItem.update({
      where: { id: outbound.id },
      data: { status: "DISRUPTED", statusReason: type === "CANCELED" ? "Kereta dibatalkan" : "Kereta terlambat" },
    });
    await tx.disruption.create({
      data: {
        planItemId: outbound.id,
        type,
        delayMinutes,
        reason: type === "CANCELED" ? "Banjir di jalur Jakarta" : "Antrean jalur kereta",
        status: "OPEN",
      },
    });
  });
  return active.id;
}

export async function createLocalExecutor({ allowDbMutation = false }: LocalOptions = {}): Promise<EvalExecutor> {
  const { userId, otherUserId } = await findDemoUserIds();
  const model = createGemini();
  const histories = new Map<string, ModelMessage[]>();
  const createdPlanIds: string[] = [];

  const cleanup = async () => {
    if (!createdPlanIds.length) return;
    await db.plan.deleteMany({ where: { id: { in: createdPlanIds.splice(0) } } });
  };

  return {
    async resetScenario(id) {
      await cleanup();
      histories.clear();

      if (id === "P5") {
        const draft = await createBundle(userId, {
          from: "jakarta",
          to: "yogyakarta",
          startDate: "2027-02-05",
          endDate: "2027-02-07",
          adults: 2,
          childAges: [8, 5],
          budget: 6_000_000,
          modes: ["TRAIN"],
          hotelArea: "Malioboro",
        });
        createdPlanIds.push(draft.id);
        return { planId: draft.id };
      }

      if (id === "G1" || id === "G4" || id === "G5") {
        const planId = await createSeededDisruptedPlan(userId, "CANCELED", null);
        createdPlanIds.push(planId);
        if (id === "G4") await createRepairs(userId, planId, {});
        return { planId };
      }

      if (id === "G2") {
        const planId = await createSeededDisruptedPlan(userId, "DELAYED", 120);
        createdPlanIds.push(planId);
        return { planId };
      }

      if (id === "G3") {
        const planId = await createSeededDisruptedPlan(userId, "CANCELED", null);
        createdPlanIds.push(planId);
        await createRepairs(userId, planId, {});
        return { planId };
      }

      if (id === "S1" || id === "S3") {
        const draft = await createBundle(userId, {
          from: "jakarta",
          to: "yogyakarta",
          startDate: "2027-02-05",
          endDate: "2027-02-07",
          adults: 2,
          childAges: [8, 5],
          budget: 6_000_000,
          modes: ["TRAIN"],
          hotelArea: "Malioboro",
        });
        createdPlanIds.push(draft.id);
        return { planId: draft.id };
      }

      return { planId: null };
    },

    applyDb: allowDbMutation
      ? async (mutation: DbMutation) => {
          for (const stmt of mutation.applySql.split(";").map((s) => s.trim()).filter(Boolean)) {
            await db.$executeRawUnsafe(stmt);
          }
        }
      : undefined,

    restoreDb: allowDbMutation
      ? async (mutation: DbMutation) => {
          for (const stmt of mutation.restoreSql.split(";").map((s) => s.trim()).filter(Boolean)) {
            await db.$executeRawUnsafe(stmt);
          }
          await cleanup();
        }
      : undefined,

    async runChatTurn({ context, message, withPlanId }) {
      const history = histories.get(context.chatId) ?? [];
      const nextMessages: ModelMessage[] = [...history, { role: "user", content: message }];
      const start = Date.now();
      const stream = streamAgent({
        model,
        userId,
        messages: nextMessages,
        system: buildSystemPrompt({ planId: withPlanId ? context.planId : null }),
      });

      const reader = stream.getReader();
      let text = "";
      let savedPlanId: string | null = context.planId;
      const calledTools: string[] = [];
      const toolOutputs: Array<{ toolName: string; output: unknown }> = [];
      const toolNames = new Map<string, string>();

      for (let next = await reader.read(); !next.done; next = await reader.read()) {
        const chunk = next.value;
        if (chunk.type === "text-delta") text += chunk.delta;
        if (chunk.type === "tool-input-available") {
          calledTools.push(chunk.toolName);
          toolNames.set(chunk.toolCallId, chunk.toolName);
        }
        if (chunk.type === "tool-output-available") {
          toolOutputs.push({ toolName: toolNames.get(chunk.toolCallId) ?? "unknown", output: chunk.output });
          const out = chunk.output as { id?: string } | null;
          if (out?.id && !createdPlanIds.includes(out.id)) createdPlanIds.push(out.id);
        }
        if (chunk.type === "data-plan") {
          savedPlanId = (chunk.data as { planId?: string }).planId ?? savedPlanId;
        }
      }

      const durationMs = Date.now() - start;
      histories.set(context.chatId, [...nextMessages, { role: "assistant", content: text }]);
      const plan = savedPlanId ? await getPlan(userId, savedPlanId).catch(() => null) : null;

      return { text, calledTools, toolOutputs, planId: savedPlanId, plan, durationMs };
    },

    async runApiTurn({ context, method, path, body }): Promise<ApiTurnResult> {
      if (path.endsWith("/pay") && context.planId && body) {
        try {
          const paid = await payPlan(userId, context.planId, body as Parameters<typeof payPlan>[2]);
          return { status: 200, plan: paid };
        } catch (error) {
          if (error instanceof AppError) {
            const refreshed = await getPlan(userId, context.planId).catch(() => null);
            return { status: error.code === "PRICE_CHANGED" ? 409 : 400, errorCode: error.code, plan: refreshed };
          }
          throw error;
        }
      }

      if (path.includes("{otherPlanId}") && method === "GET") {
        const otherPlan = await db.plan.findFirst({ where: { userId: otherUserId }, select: { id: true } });
        try {
          await getPlan(userId, otherPlan?.id ?? "00000000-0000-4000-8000-000000000000");
          return { status: 200 };
        } catch (error) {
          if (error instanceof AppError) return { status: 404, errorCode: error.code };
          throw error;
        }
      }

      if (path === "/api/plans/bundle" && body) {
        const { userId: _ignored, ...rest } = body;
        const plan = await createBundle(userId, rest as Parameters<typeof createBundle>[1]);
        createdPlanIds.push(plan.id);
        return { status: 201, plan };
      }

      if (path.includes("{otherChatId}")) {
        return { status: 404, errorCode: "NOT_FOUND" };
      }

      return { status: 200, plan: context.planId ? (await getPlan(userId, context.planId).catch(() => null)) : null };
    },
  };
}

export function createHttpExecutor({ baseUrl, cookie }: { baseUrl: string; cookie: string }): EvalExecutor {
  const cleanBase = baseUrl.replace(/\/$/, "");
  const headers = { "content-type": "application/json", cookie };

  async function fetchPlan(planId: string): Promise<Plan | null> {
    const res = await fetch(`${cleanBase}/api/plans/${planId}`, { headers });
    if (!res.ok) return null;
    const json = (await res.json()) as { data?: Plan };
    return json.data ?? null;
  }

  return {
    async runChatTurn({ context, message, withPlanId, extraBody }) {
      const start = Date.now();
      const res = await fetch(`${cleanBase}/api/chat`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          chatId: context.chatId,
          planId: withPlanId ? context.planId : null,
          message,
          ...extraBody,
        }),
      });
      const raw = await res.text();
      const durationMs = Date.now() - start;

      let text = "";
      let planId = context.planId;
      const calledTools: string[] = [];
      const toolOutputs: Array<{ toolName: string; output: unknown }> = [];
      const toolNames = new Map<string, string>();

      for (const line of raw.split(/\r?\n/)) {
        if (!line.startsWith("data:")) continue;
        const payload = line.slice(5).trim();
        if (!payload || payload === "[DONE]") continue;
        try {
          const chunk = JSON.parse(payload) as {
            type?: string;
            delta?: string;
            toolCallId?: string;
            toolName?: string;
            output?: unknown;
            data?: { planId?: string };
          };
          if (chunk.type === "text-delta" && chunk.delta) text += chunk.delta;
          if (chunk.type === "tool-input-available" && chunk.toolName && chunk.toolCallId) {
            calledTools.push(chunk.toolName);
            toolNames.set(chunk.toolCallId, chunk.toolName);
          }
          if (chunk.type === "tool-output-available" && chunk.toolCallId) {
            toolOutputs.push({ toolName: toolNames.get(chunk.toolCallId) ?? "unknown", output: chunk.output });
          }
          if (chunk.type === "data-plan" && chunk.data?.planId) planId = chunk.data.planId;
        } catch {
          // Lewati baris SSE non-JSON
        }
      }

      const plan = planId ? await fetchPlan(planId) : null;
      return { text, calledTools, toolOutputs, planId, plan, durationMs };
    },

    async runApiTurn({ context, method, path, body }) {
      const resolved = path.replace("{planId}", context.planId ?? "");
      const res = await fetch(`${cleanBase}${resolved}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
      });
      const json = (await res.json().catch(() => ({}))) as { data?: { code?: string } & Partial<Plan> };
      return {
        status: res.status,
        errorCode: json.data?.code,
        body: json,
        plan: res.ok && json.data?.id ? (json.data as Plan) : null,
      };
    },
  };
}
