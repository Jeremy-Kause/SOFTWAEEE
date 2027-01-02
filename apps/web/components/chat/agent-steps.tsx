// Langkah kerja asisten: apa yang sedang dan sudah dicek. Langkah jawaban lama terlipat.
import { CheckIcon, CloseIcon } from "@/components/ui/icons";
import type { AgentStep } from "@/lib/chat-stream";

function StepMark({ status }: { status: AgentStep["status"] }) {
  if (status === "running") {
    return <span aria-hidden="true" className="working-dot mx-1 size-3 shrink-0 rounded-full bg-ring" />;
  }
  return (
    <span
      className={`flex size-5 shrink-0 items-center justify-center rounded-full text-primary-foreground ${
        status === "error" ? "bg-warning" : "bg-primary"
      }`}
    >
      {status === "error" ? <CloseIcon size={12} strokeWidth={3} /> : <CheckIcon size={12} strokeWidth={3.5} />}
    </span>
  );
}

export function AgentSteps({ steps, folded }: { steps: AgentStep[]; folded: boolean }) {
  const list = (
    <ol className="space-y-2">
      {steps.map((step) => (
        <li key={step.id} className="flex items-center gap-2.5 text-[0.9375rem] text-muted-foreground">
          <StepMark status={step.status} />
          <span>
            {step.label}
            {step.status === "error" ? ", belum berhasil" : ""}
          </span>
        </li>
      ))}
    </ol>
  );
  if (!folded) return list;
  return (
    <details className="text-[0.9375rem] text-muted-foreground">
      <summary className="inline-flex min-h-8 items-center underline underline-offset-4">{steps.length} langkah kerja</summary>
      <div className="mt-2">{list}</div>
    </details>
  );
}
