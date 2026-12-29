// Kerangka muat sementara dengan permukaan kawah halus tanpa lompatan tata letak.
import type { HTMLAttributes } from "react";

export function Skeleton({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-xl bg-[var(--crater)] ${className}`}
      {...props}
    />
  );
}
