import { apiErrorSchema, apiSuccessSchema, chatSchema } from "@buywaee/contracts";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/chats/[chatId]/route";
import { OTHER_USER, USER } from "../helpers/rina";

type ChatRow = { id: string; userId: string; planId: string | null; messages: unknown[] };

const { getSession, chats } = vi.hoisted(() => ({
  getSession: vi.fn(),
  chats: [] as ChatRow[],
}));

vi.mock("@/lib/auth", () => ({ auth: { api: { getSession } } }));
vi.mock("@buywaee/db", () => ({
  db: {
    chat: {
      findFirst: vi.fn(
        async ({ where }: { where: { id: string; userId: string } }) =>
          chats.find((row) => row.id === where.id && row.userId === where.userId) ?? null,
      ),
    },
  },
}));

const CHAT_ID = "44444444-4444-4444-8444-444444444444";
const UNKNOWN_CHAT = "55555555-5555-4555-8555-555555555555";
const PLAN_ID = "66666666-6666-4666-8666-666666666666";

const call = (chatId: string) =>
  GET(new Request(`http://localhost/api/chats/${chatId}`), { params: Promise.resolve({ chatId }) });

beforeEach(() => {
  chats.length = 0;
  getSession.mockReset().mockResolvedValue({ user: { id: USER } });
});

describe("GET /api/chats/:chatId", () => {
  it("menjawab riwayat percakapan sesuai kontrak", async () => {
    const messages = [
      { id: "m1", role: "user", parts: [{ type: "text", text: "Liburan ke Jogja" }] },
      {
        id: "m2",
        role: "assistant",
        parts: [
          { type: "tool-list_cities", toolCallId: "c1", state: "output-available", input: {}, output: [] },
          { type: "data-plan", data: { planId: PLAN_ID } },
          { type: "text", text: "Bundle siap." },
        ],
      },
    ];
    chats.push({ id: CHAT_ID, userId: USER, planId: PLAN_ID, messages });

    const response = await call(CHAT_ID);

    expect(response.status).toBe(200);
    expect(apiSuccessSchema(chatSchema).parse(await response.json()).data).toEqual({
      id: CHAT_ID,
      planId: PLAN_ID,
      messages,
    });
  });

  it("menjawab 404 untuk percakapan milik akun lain", async () => {
    chats.push({ id: CHAT_ID, userId: OTHER_USER, planId: null, messages: [] });

    const response = await call(CHAT_ID);

    expect(response.status).toBe(404);
    expect(apiErrorSchema.parse(await response.json()).data.code).toBe("NOT_FOUND");
  });

  it.each([UNKNOWN_CHAT, "bukan-uuid"])("menjawab 404 untuk percakapan yang tidak ada (%s)", async (chatId) => {
    const response = await call(chatId);

    expect(response.status).toBe(404);
    expect(apiErrorSchema.parse(await response.json()).data.code).toBe("NOT_FOUND");
  });

  it("menjawab 401 tanpa sesi", async () => {
    getSession.mockResolvedValue(null);

    const response = await call(CHAT_ID);

    expect(response.status).toBe(401);
    expect(apiErrorSchema.parse(await response.json()).data.code).toBe("UNAUTHORIZED");
  });
});
