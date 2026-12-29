// Kerangka muat sementara dengan permukaan kawah halus tanpa lompatan tata letak.
import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse rounded-xl bg-[var(--crater)]", className)}
      {...props}
    />
  );
}
