// Kartu permukaan berlapis dengan highlight tepi atas dan bayangan ambient halus.
import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  elevated?: boolean;
  highlighted?: boolean;
}

export function Card({ elevated = false, highlighted = false, className, ...props }: CardProps) {
  const surface = highlighted ? "surface-focal" : elevated ? "surface-elevated" : "surface-card";

  return (
    <div
      className={cn("rounded-2xl transition-[border-color,box-shadow] duration-150", surface, className)}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("px-5 pt-5 pb-3", className)} {...props} />;
}

export function CardTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn("text-base font-semibold leading-none tracking-tight text-[var(--ink-1)]", className)} {...props} />;
}

export function CardDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("text-[13px] text-[var(--ink-2)]", className)} {...props} />;
}

export function CardContent({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("px-5 pb-5", className)} {...props} />;
}

export function CardFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex items-center px-5 pb-5 pt-0", className)} {...props} />;
}
