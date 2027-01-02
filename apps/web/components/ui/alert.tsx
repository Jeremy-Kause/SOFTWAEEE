// Kotak pemberitahuan untuk informasi, peringatan, dan kegagalan.
import { cva } from "class-variance-authority";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type AlertTone = "info" | "warn" | "danger";

const alertVariants = cva("rounded-xl px-5 py-4", {
  variants: {
    tone: {
      info: "bg-secondary",
      warn: "bg-warning-soft",
      danger: "bg-danger-soft",
    },
  },
});

interface AlertProps {
  tone?: AlertTone;
  title?: string;
  children?: ReactNode;
  className?: string;
}

export function Alert({ tone = "info", title, children, className }: AlertProps) {
  return (
    <div role={tone === "info" ? "status" : "alert"} className={cn(alertVariants({ tone }), className)}>
      {title ? <p className="font-semibold">{title}</p> : null}
      {children}
    </div>
  );
}
