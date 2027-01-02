// Kotak abu-abu berdenyut selama isi halaman dimuat.
import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div aria-hidden="true" className={cn("animate-pulse rounded-2xl bg-border/60", className)} {...props} />;
}
