// Model tiruan untuk test agen: setiap elemen adalah satu langkah model, tanpa memanggil Gemini.
import { simulateReadableStream } from "ai";
import { MockLanguageModelV4 } from "ai/test";

export type MockStep = { text?: string[]; calls?: { tool: string; input: unknown }[] };

const usage = {
  inputTokens: { total: 1, noCache: 1, cacheRead: undefined, cacheWrite: undefined },
  outputTokens: { total: 1, text: 1, reasoning: undefined },
};

function stepStream({ text = [], calls = [] }: MockStep, step: number) {
  const id = `text-${step}`;
  return {
    stream: simulateReadableStream({
      chunks: [
        ...(text.length
          ? [
              { type: "text-start" as const, id },
              ...text.map((delta) => ({ type: "text-delta" as const, id, delta })),
              { type: "text-end" as const, id },
            ]
          : []),
        ...calls.map(({ tool, input }, index) => ({
          type: "tool-call" as const,
          toolCallId: `call-${step}-${index + 1}`,
          toolName: tool,
          input: JSON.stringify(input),
        })),
        {
          type: "finish" as const,
          finishReason: { unified: calls.length ? ("tool-calls" as const) : ("stop" as const), raw: undefined },
          usage,
        },
      ],
    }),
  };
}

// Langkah terakhir diulang kalau agen meminta lebih banyak langkah dari yang disediakan
export function mockModel(...steps: MockStep[]) {
  let count = 0;
  return new MockLanguageModelV4({
    doStream: async () => {
      const step = steps[Math.min(count, steps.length - 1)];
      return stepStream(step, ++count);
    },
  });
}
