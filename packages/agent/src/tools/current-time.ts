// Tool contoh untuk menguji function calling. Hapus setelah tool pertama dari core masuk.
export const currentTimeTool = {
  type: "function" as const,
  name: "get_current_time",
  description: "Waktu sekarang dalam format ISO 8601.",
  parameters: { type: "object", properties: {} },
};

export function getCurrentTime() {
  return { now: process.env.DEMO_NOW || new Date().toISOString() };
}
