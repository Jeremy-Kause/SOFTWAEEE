import { currentTimeTool } from "@buywaee/agent";
import { generateText, isStepCount } from "ai";
import { MockLanguageModelV4 } from "ai/test";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => vi.unstubAllEnvs());

const usage = {
  inputTokens: { total: 1, noCache: 1, cacheRead: undefined, cacheWrite: undefined },
  outputTokens: { total: 1, text: 1, reasoning: undefined },
};

describe("loop agen", () => {
  it("menjalankan tool yang diminta model, tanpa memanggil Gemini", async () => {
    vi.stubEnv("DEMO_NOW", "2026-12-20T09:00:00+07:00");

    const model = new MockLanguageModelV4({
      doGenerate: [
        {
          content: [{ type: "tool-call", toolCallId: "1", toolName: "get_current_time", input: "{}" }],
          finishReason: { unified: "tool-calls", raw: undefined },
          usage,
          warnings: [],
        },
        {
          content: [{ type: "text", text: "selesai" }],
          finishReason: { unified: "stop", raw: undefined },
          usage,
          warnings: [],
        },
      ],
    });

    const result = await generateText({
      model,
      tools: { get_current_time: currentTimeTool },
      stopWhen: isStepCount(15),
      prompt: "Jam berapa?",
    });

    expect(result.steps[0].toolResults[0].output).toEqual({ now: "2026-12-20T09:00:00+07:00" });
    expect(result.text).toBe("selesai");
  });
});
