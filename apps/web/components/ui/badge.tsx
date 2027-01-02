// Penanda status ringkas berupa teks berwarna.
import { cva } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import type { BadgeTone } from "@/lib/format";
import { cn } from "@/lib/utils";

const badgeVariants = cva("inline-flex items-center rounded-sm px-2.5 py-0.5 text-sm font-semibold whitespace-nowrap", {
  variants: {
    tone: {
      info: "bg-secondary text-secondary-foreground",
      solid: "bg-primary text-primary-foreground",
      warn: "bg-warning-soft text-warning",
      danger: "bg-danger-soft text-destructive",
      neutral: "bg-muted text-muted-foreground",
    },
  },
});

export function Badge({ tone, className, ...props }: HTMLAttributes<HTMLSpanElement> & { tone: BadgeTone }) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}
