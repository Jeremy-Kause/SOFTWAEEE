// Kotak pemberitahuan semantik datar dan tenang untuk peringatan maupun ringkasan status.
import { cva } from "class-variance-authority";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { AlertTriangleIcon, CheckCircleIcon, ShieldCheckIcon, XCircleIcon } from "./icons";

export type AlertTone = "info" | "safe" | "warn" | "danger";

const alertVariants = cva("flex items-start gap-3 rounded-xl border px-4 py-3 text-[13px]", {
  variants: {
    tone: {
      info: "bg-[var(--earth-wash)] border-[var(--hairline-earth)] text-[var(--earth-bright)]",
      safe: "bg-[var(--safe-wash)] border-[var(--safe-line)] text-[var(--safe-ink)]",
      warn: "bg-[var(--warn-wash)] border-[var(--warn-line)] text-[var(--warn-ink)]",
      danger: "bg-[var(--danger-wash)] border-[var(--danger-line)] text-[var(--danger-ink)]",
    },
  },
  defaultVariants: {
    tone: "info",
  },
});

interface AlertProps {
  tone?: AlertTone;
  title?: string;
  children: ReactNode;
  className?: string;
}

export function Alert({ tone = "info", title, children, className }: AlertProps) {
  const Icon =
    tone === "safe"
      ? CheckCircleIcon
      : tone === "warn"
        ? AlertTriangleIcon
        : tone === "danger"
          ? XCircleIcon
          : ShieldCheckIcon;

  return (
    <div
      role={tone === "danger" || tone === "warn" ? "alert" : "status"}
      className={cn(alertVariants({ tone }), className)}
    >
      <Icon size={16} className="mt-0.5 shrink-0" />
      <div className="min-w-0 flex-1 space-y-1">
        {title ? <p className="font-semibold text-[var(--ink-1)]">{title}</p> : null}
        <div className="leading-relaxed text-[var(--ink-2)]">{children}</div>
      </div>
    </div>
  );
}
