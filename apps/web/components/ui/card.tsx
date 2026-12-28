// Kartu permukaan berlapis dengan highlight tepi atas dan bayangan ambient halus.
import type { HTMLAttributes } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  elevated?: boolean;
  highlighted?: boolean;
}

export function Card({ elevated = false, highlighted = false, className = "", ...props }: CardProps) {
  const surface = highlighted ? "surface-focal" : elevated ? "surface-elevated" : "surface-card";

  return (
    <div
      className={`rounded-2xl transition-[border-color,box-shadow] duration-150 ${surface} ${className}`}
      {...props}
    />
  );
}

export function CardHeader({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`px-5 pt-5 pb-3 ${className}`} {...props} />;
}

export function CardContent({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`px-5 pb-5 ${className}`} {...props} />;
}
