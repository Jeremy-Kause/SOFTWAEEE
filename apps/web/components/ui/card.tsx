// Kotak isi: abu-abu di halaman putih, putih di halaman abu-abu, atau merah muda untuk gangguan.
import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const cardVariants = cva("rounded-2xl", {
  variants: {
    tone: {
      muted: "bg-muted",
      plain: "bg-card",
      outline: "border bg-card",
      danger: "bg-danger-soft",
    },
  },
  defaultVariants: { tone: "muted" },
});

export function Card({
  tone,
  className,
  ...props
}: HTMLAttributes<HTMLDivElement> & VariantProps<typeof cardVariants>) {
  return <div className={cn(cardVariants({ tone }), className)} {...props} />;
}
