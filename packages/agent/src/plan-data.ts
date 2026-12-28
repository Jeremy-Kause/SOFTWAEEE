// Sisipkan data-plan ke stream setelah tool berhasil menyimpan rencana, supaya halaman mengambil ulang isinya.
import type { ToolName } from "@buywaee/contracts";
import type { UIMessageChunk } from "ai";

const SAVES_PLAN = new Set<string>(["create_bundle", "update_plan", "create_repairs"] satisfies ToolName[]);

export function withPlanData() {
  const saving = new Set<string>();

  return new TransformStream<UIMessageChunk, UIMessageChunk>({
    transform(chunk, controller) {
      controller.enqueue(chunk);
      if (chunk.type === "tool-input-available" && SAVES_PLAN.has(chunk.toolName)) saving.add(chunk.toolCallId);
      if (chunk.type === "tool-output-available" && saving.has(chunk.toolCallId)) {
        // Hasil tool berupa rencana, atau { error } kalau gagal
        const { id } = chunk.output as { id?: string };
        if (id) controller.enqueue({ type: "data-plan", data: { planId: id } });
      }
    },
  });
}
