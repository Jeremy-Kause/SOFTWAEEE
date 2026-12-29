// Penanda status ringkas dan terdesaturasi dengan pasangan titik/ikon serta teks.
import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import type { BadgeTone } from "@/lib/format";
import { cn } from "@/lib/utils";

export const badgeVariants = cva(
  "inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2 py-0.5 text-[11px] font-medium leading-4",
  {
    variants: {
      tone: {
        earth: "bg-[var(--earth-wash)] text-[var(--earth-bright)] border-[var(--hairline-earth)]",
        safe: "bg-[var(--safe-wash)] text-[var(--safe-ink)] border-[var(--safe-line)]",
        warn: "bg-[var(--warn-wash)] text-[var(--warn-ink)] border-[var(--warn-line)]",
        danger: "bg-[var(--danger-wash)] text-[var(--danger-ink)] border-[var(--danger-line)]",
        neutral: "bg-[var(--neutral-wash)] text-[var(--neutral-ink)] border-[var(--neutral-line)]",
      },
    },
    defaultVariants: {
      tone: "neutral",
    },
  },
);

interface BadgeProps extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {
  tone?: BadgeTone;
}

export function Badge({ tone = "neutral", className, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}
