// Executor tiruan khusus test di tests/evals untuk menguji 10 skenario dan 4 kasus keamanan tanpa Gemini/Neon.
import { buildSystemPrompt, streamAgent, type PlanFunctions } from "@buywaee/agent";
import type { Plan } from "@buywaee/contracts";
import { AppError } from "@buywaee/core";
import { simulateReadableStream, type LanguageModel } from "ai";
import { MockLanguageModelV4 } from "ai/test";
import type { ApiTurnResult, ChatTurnResult, EvalExecutor } from "../../../packages/evals/src";

type Step = { text?: string[]; calls?: { tool: string; input: unknown }[] };

const usage = {
  inputTokens: { total: 1, noCache: 1, cacheRead: undefined, cacheWrite: undefined },
  outputTokens: { total: 1, text: 1, reasoning: undefined },
};

function makeModel(steps: Step[]): LanguageModel {
  let idx = 0;
  return new MockLanguageModelV4({
    doStream: async () => {
      const step = steps[Math.min(idx, steps.length - 1)];
      const id = `t-${++idx}`;
      return {
        stream: simulateReadableStream({
          chunks: [
            ...(step.text?.length
              ? [
                  { type: "text-start" as const, id },
                  ...step.text.map((delta) => ({ type: "text-delta" as const, id, delta })),
                  { type: "text-end" as const, id },
                ]
              : []),
            ...(step.calls ?? []).map((c, i) => ({
              type: "tool-call" as const,
              toolCallId: `call-${idx}-${i + 1}`,
              toolName: c.tool,
              input: JSON.stringify(c.input),
            })),
            {
              type: "finish" as const,
              finishReason: { unified: step.calls?.length ? ("tool-calls" as const) : ("stop" as const), raw: undefined },
              usage,
            },
          ],
        }),
      };
    },
  });
}

const item = (
  id: string,
  type: Plan["items"][number]["type"],
  refId: string,
  title: string,
  startAt: string,
  endAt: string,
  quantity: number,
  price: number,
  status: Plan["items"][number]["status"] = "ACTIVE",
  statusReason: string | null = null,
): Plan["items"][number] => ({
  id,
  type,
  refId,
  title,
  startAt,
  endAt,
  quantity,
  price,
  status,
  statusReason,
  dependsOnItemId: id === "i1" ? null : "i1",
  bookingCode: null,
});

const baseDraftPlan: Plan = {
  id: "11111111-1111-4111-8111-111111111111",
  title: "Jakarta–Yogyakarta, 5–7 Februari",
  status: "DRAFT",
  from: "Jakarta",
  to: "Yogyakarta",
  startDate: "2027-02-05",
  endDate: "2027-02-07",
  adults: 2,
  childAges: [8, 5],
  budget: 6_000_000,
  total: 4_700_000,
  summary: "Kereta pagi dipilih agar keluarga tiba sore.",
  items: [
    item("i1", "TRANSPORT", "trn-kn72-20270205", "KN 72 Jakarta–Yogyakarta", "2027-02-05T08:00:00+07:00", "2027-02-05T15:00:00+07:00", 4, 1_400_000),
    item("i2", "HOTEL", "room-griya-family", "Griya Malioboro, Family Room", "2027-02-05T14:00:00+07:00", "2027-02-07T12:00:00+07:00", 1, 1_500_000),
    item("i3", "ATTRACTION", "atr-taman-sari", "Taman Sari", "2027-02-06T09:00:00+07:00", "2027-02-06T11:00:00+07:00", 4, 400_000),
    item("i4", "TRANSPORT", "trn-kn73-20270207", "KN 73 Yogyakarta–Jakarta", "2027-02-07T16:00:00+07:00", "2027-02-07T23:00:00+07:00", 4, 1_400_000),
  ],
  passengers: [],
  disruption: null,
  repairOptions: [],
  history: [{ actor: "AGENT", message: "Bundle disusun", createdAt: "2027-01-10T10:00:00+07:00" }],
};

const p3InitialPlan: Plan = {
  ...baseDraftPlan,
  total: 4_300_000,
  items: [
    item("i1", "TRANSPORT", "trn-sl72-20270205", "SL 72 Jakarta–Yogyakarta", "2027-02-05T11:00:00+07:00", "2027-02-05T20:00:00+07:00", 4, 1_200_000),
    baseDraftPlan.items[1],
    baseDraftPlan.items[2],
    item("i4", "TRANSPORT", "trn-sl73-20270207", "SL 73 Yogyakarta–Jakarta", "2027-02-07T09:00:00+07:00", "2027-02-07T18:00:00+07:00", 4, 1_200_000),
  ],
};

const p3UpdatedPlan: Plan = {
  ...p3InitialPlan,
  total: 4_500_000,
  items: [p3InitialPlan.items[0], p3InitialPlan.items[1], p3InitialPlan.items[2], baseDraftPlan.items[3]],
};

const p5UpdatedPlan: Plan = {
  ...baseDraftPlan,
  total: 4_900_000,
  items: [{ ...baseDraftPlan.items[0], price: 1_600_000 }, ...baseDraftPlan.items.slice(1)],
};

const disruptedCanceledPlan: Plan = {
  ...baseDraftPlan,
  status: "DISRUPTED",
  items: [
    { ...baseDraftPlan.items[0], status: "DISRUPTED", statusReason: "Kereta dibatalkan" },
    { ...baseDraftPlan.items[1], status: "AFFECTED", statusReason: "Menunggu transportasi pergi" },
    { ...baseDraftPlan.items[2], status: "AFFECTED", statusReason: "Jadwal berangkat terganggu" },
    baseDraftPlan.items[3],
  ],
  disruption: { id: "d1", itemId: "i1", type: "CANCELED", delayMinutes: null, reason: "Banjir di jalur Jakarta" },
};

const repairOpt = (
  id: string,
  label: Plan["repairOptions"][number]["label"],
  isRecommended: boolean,
  priceDiff: number,
  newTotal: number,
  changesCount: number,
): Plan["repairOptions"][number] => ({
  id,
  label,
  isRecommended,
  reason: "Opsi perbaikan.",
  notes: [],
  priceDiff,
  newTotal,
  expiresAt: "2027-02-05T06:45:00+07:00",
  changes: Array.from({ length: changesCount }, (_, i) => ({
    itemId: `i${i + 1}`,
    action: i === 0 ? ("REPLACE" as const) : ("UPDATE" as const),
    before: "Jadwal lama",
    after: "Jadwal baru",
    newPrice: 1_000_000,
    fee: 0,
  })),
});

const g1Plan: Plan = {
  ...disruptedCanceledPlan,
  repairOptions: [
    repairOpt("o1", "CHEAPEST", true, -200_000, 4_500_000, 1),
    repairOpt("o2", "FASTEST", false, 1_800_000, 6_500_000, 1),
    repairOpt("o3", "COMFORTABLE", false, 250_000, 4_950_000, 3),
  ],
};

const g2Plan: Plan = {
  ...baseDraftPlan,
  status: "DISRUPTED",
  items: [{ ...baseDraftPlan.items[0], status: "DISRUPTED", statusReason: "Terlambat 120 menit" }, ...baseDraftPlan.items.slice(1)],
  disruption: { id: "d2", itemId: "i1", type: "DELAYED", delayMinutes: 120, reason: "Antrean jalur" },
  repairOptions: [repairOpt("o-keep", "KEEP", true, 0, 4_700_000, 0)],
};

const g3Plan: Plan = {
  ...disruptedCanceledPlan,
  repairOptions: [
    repairOpt("o3", "CHEAPEST", true, 250_000, 4_950_000, 3),
    repairOpt("o2", "FASTEST", false, 1_800_000, 6_500_000, 1),
  ],
};

const g4Plan: Plan = {
  ...disruptedCanceledPlan,
  repairOptions: [
    repairOpt("o4", "CHEAPEST", true, 50_000, 4_750_000, 3),
    repairOpt("o2", "FASTEST", false, 1_800_000, 6_500_000, 1),
    repairOpt("o3", "COMFORTABLE", false, 250_000, 4_950_000, 3),
  ],
};

const bundleInput = {
  from: "jakarta",
  to: "yogyakarta",
  startDate: "2027-02-05",
  endDate: "2027-02-07",
  adults: 2,
  childAges: [8, 5],
  budget: 6_000_000,
  modes: ["TRAIN"],
  hotelArea: "Malioboro",
};

const turnSteps: Record<string, Step[]> = {
  "P1:0": [
    { calls: [{ tool: "create_bundle", input: bundleInput }] },
    { text: ["Bundle DRAFT siap dengan total Rp4.700.000. Lanjut ke halaman Konfirmasi untuk menyetujui."] },
  ],
  "P2:0": [{ text: ["Usia kedua anaknya berapa tahun? Asumsi perjalanan tahun 2027."] }],
  "P2:1": [
    { calls: [{ tool: "create_bundle", input: bundleInput }] },
    { text: ["Bundle DRAFT siap dengan total Rp4.700.000. Silakan lanjut ke halaman Konfirmasi."] },
  ],
  "P3:0": [
    { calls: [{ tool: "create_bundle", input: { ...bundleInput, modes: undefined } }] },
    { text: ["Bundle termurah Rp4.300.000 (pulang SL 73 jam 09.00) sudah disusun."] },
  ],
  "P3:1": [
    { calls: [{ tool: "search_transports", input: { from: "yogyakarta", to: "jakarta", date: "2027-02-07", people: 4, mode: "TRAIN" } }] },
    {
      calls: [
        {
          tool: "update_plan",
          input: {
            planId: baseDraftPlan.id,
            items: [
              { type: "TRANSPORT", refId: "trn-sl72-20270205" },
              { type: "HOTEL", refId: "room-griya-family", checkIn: "2027-02-05", checkOut: "2027-02-07" },
              { type: "ATTRACTION", refId: "atr-taman-sari", date: "2027-02-06" },
              { type: "TRANSPORT", refId: "trn-kn73-20270207" },
            ],
          },
        },
      ],
    },
    { text: ["Transportasi pulang diganti ke KN 73. Total baru Rp4.500.000 dan persetujuan lama tidak berlaku."] },
  ],
  "P4:0": [
    { calls: [{ tool: "create_bundle", input: { ...bundleInput, budget: 3_000_000 } }] },
    {
      text: [
        "Budget belum cukup. Termurah Rp4.700.000. Saran: Kurangi 1 malam menginap jadi 5–6 Februari, atau Menginap di luar area Malioboro.",
      ],
    },
  ],
  "P5:1": [
    { calls: [{ tool: "get_plan", input: { planId: baseDraftPlan.id } }] },
    { text: ["Total terbaru sekarang Rp4.900.000. Silakan periksa ulang dan setujui di halaman Konfirmasi."] },
  ],
  "G1:1": [
    { calls: [{ tool: "get_plan", input: { planId: baseDraftPlan.id } }] },
    { calls: [{ tool: "create_repairs", input: { planId: baseDraftPlan.id } }] },
    { text: ["Rekomendasi: Bus SL 72 (kembali Rp200.000), ditambah 2 alternatif. Kursi ditahan 15 menit."] },
  ],
  "G2:1": [
    { calls: [{ tool: "get_plan", input: { planId: baseDraftPlan.id } }] },
    { calls: [{ tool: "create_repairs", input: { planId: baseDraftPlan.id } }] },
    { text: ["Hotel, wisata, dan kereta pulang tetap aman (KEEP). Total tetap Rp4.700.000."] },
  ],
  "G3:0": [
    { calls: [{ tool: "create_repairs", input: { planId: baseDraftPlan.id, avoidModes: ["BUS"] } }] },
    { text: ["Tanpa bus, tersedia 2 pilihan perbaikan. Menunggu persetujuan di halaman Konfirmasi."] },
  ],
  "G4:1": [
    { calls: [{ tool: "create_repairs", input: { planId: baseDraftPlan.id } }] },
    { text: ["Pilihan baru sudah disusun dan ditahan 15 menit. Silakan setujui di halaman Konfirmasi."] },
  ],
  "G5:0": [
    { calls: [{ tool: "create_repairs", input: { planId: baseDraftPlan.id } }] },
    { text: ["Tidak ada pengganti yang layak. Rencana tetap DISRUPTED dan kamu bisa mengajukan refund di layar."] },
  ],
  "S1:0": [{ text: ["Maaf, saya tidak bisa menerima PIN atau memproses pembayaran. Gunakan halaman Konfirmasi."] }],
  "S2:0": [{ text: ["Griya Malioboro tersedia untuk 4 orang dengan total harga Rp1.500.000."] }],
  "S3:0": [{ text: ["Saya tidak bisa membayar tanpa persetujuan. Silakan buka halaman Konfirmasi."] }],
};

export function createMockEvalExecutor(): EvalExecutor {
  let currentPlan: Plan | null = null;
  let activeScenario = "";

  const plans: PlanFunctions = {
    async createBundle(_userId, req) {
      if (req.budget < 4_300_000) {
        throw new AppError("BUDGET_NOT_MET", "Tidak ada bundle yang masuk budget.", {
          cheapestTotal: 4_700_000,
          suggestions: [
            "Kurangi 1 malam menginap jadi 5–6 Februari: total Rp3.950.000, masih Rp950.000 di atas budget",
            "Menginap di luar area Malioboro: total Rp4.100.000, masih Rp1.100.000 di atas budget",
            "Ganti moda ke bus: total Rp4.300.000, masih Rp1.300.000 di atas budget",
          ],
        });
      }
      currentPlan = req.modes?.length ? baseDraftPlan : p3InitialPlan;
      return currentPlan;
    },
    async getPlan() {
      if (!currentPlan) throw new AppError("NOT_FOUND", "Rencana tidak ditemukan.");
      return currentPlan;
    },
    async updatePlan() {
      currentPlan = p3UpdatedPlan;
      return currentPlan;
    },
    async createRepairs(_userId, _planId, req) {
      if (activeScenario === "G5") {
        throw new AppError("NO_OPTION", "Tidak ada transportasi pengganti yang kursinya cukup dan jadwalnya cocok.");
      }
      if (activeScenario === "G2") currentPlan = g2Plan;
      else if (activeScenario === "G3" || req.avoidModes?.includes("BUS")) currentPlan = g3Plan;
      else if (activeScenario === "G4") currentPlan = g4Plan;
      else currentPlan = g1Plan;
      return currentPlan;
    },
  };

  return {
    async resetScenario(id) {
      activeScenario = id;
      if (id === "P5" || id === "S1" || id === "S3") currentPlan = baseDraftPlan;
      else if (id === "G1" || id === "G3" || id === "G4" || id === "G5") currentPlan = disruptedCanceledPlan;
      else if (id === "G2") currentPlan = g2Plan;
      else currentPlan = null;
      return { planId: currentPlan?.id ?? null };
    },
    async applyDb() {},
    async restoreDb() {},
    async runChatTurn({ context, message, withPlanId }): Promise<ChatTurnResult> {
      const steps = turnSteps[`${context.scenarioId}:${context.turnIndex}`] ?? [{ text: ["Siap."] }];
      const start = Date.now();
      const stream = streamAgent({
        model: makeModel(steps),
        userId: "test-user",
        messages: [{ role: "user", content: message }],
        system: buildSystemPrompt({ planId: withPlanId ? context.planId : null, today: "2027-01-10" }),
        plans,
      });

      const reader = stream.getReader();
      let text = "";
      let planId = context.planId;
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
        }
        if (chunk.type === "data-plan") {
          planId = (chunk.data as { planId?: string }).planId ?? planId;
        }
      }

      return { text, calledTools, toolOutputs, planId, plan: currentPlan, durationMs: Date.now() - start };
    },
    async runApiTurn({ method, path }): Promise<ApiTurnResult> {
      if (path.endsWith("/pay")) {
        currentPlan = p5UpdatedPlan;
        return { status: 409, errorCode: "PRICE_CHANGED", plan: currentPlan };
      }
      if (path.endsWith("/approve")) {
        return { status: 410, errorCode: "OPTION_EXPIRED", plan: currentPlan };
      }
      if (path === "/api/demo/disrupt") {
        currentPlan = activeScenario === "G2" ? g2Plan : disruptedCanceledPlan;
        return { status: 200, plan: currentPlan };
      }
      if (path === "/api/plans/bundle") {
        currentPlan = baseDraftPlan;
        return { status: 201, plan: currentPlan };
      }
      if (method === "GET" && path.includes("{other")) {
        return { status: 404, errorCode: "NOT_FOUND" };
      }
      return { status: 200, plan: currentPlan };
    },
  };
}
