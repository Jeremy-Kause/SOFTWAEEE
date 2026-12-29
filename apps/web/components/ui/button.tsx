// Tombol taktil berdimensi (cahaya atas + bayangan + umpan balik tekan scale 0.98).
import type { ButtonHTMLAttributes } from "react";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger" | "soft";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

const VARIANT_STYLES: Record<ButtonVariant, string> = {
  primary: "btn-primary-depth text-[#f8fbff]",
  secondary: "btn-secondary-depth text-[var(--ink-1)]",
  outline:
    "bg-[rgba(255,255,255,0.02)] text-[var(--ink-1)] border border-[var(--hairline-mid)] hover:border-[var(--hairline-strong)] hover:bg-[rgba(255,255,255,0.05)]",
  ghost:
    "bg-transparent text-[var(--ink-2)] border border-transparent hover:text-[var(--ink-1)] hover:bg-[rgba(255,255,255,0.05)]",
  soft:
    "bg-[var(--earth-wash)] text-[var(--earth-bright)] border border-[var(--hairline-earth)] shadow-[inset_0_1px_0_rgba(152,200,255,0.16)] hover:bg-[rgba(94,166,247,0.18)]",
  danger:
    "bg-[linear-gradient(180deg,rgba(235,107,121,0.18)_0%,rgba(235,107,121,0.10)_100%)] text-[var(--danger-ink)] border border-[var(--danger-line)] shadow-[inset_0_1px_0_rgba(255,180,188,0.15)] hover:bg-[rgba(235,107,121,0.22)]",
};

const SIZE_STYLES: Record<ButtonSize, string> = {
  sm: "h-9 px-3 text-[13px] rounded-[9px] gap-1.5",
  md: "h-10 px-4 text-[13px] rounded-[10px] gap-2",
  lg: "h-12 px-5 text-sm rounded-xl gap-2",
};

export function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex cursor-pointer items-center justify-center font-medium transition-[background-color,border-color,color,transform,box-shadow] duration-150 ease-[var(--ease-out)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40 ${VARIANT_STYLES[variant]} ${SIZE_STYLES[size]} ${fullWidth ? "w-full" : ""} ${className}`}
      {...props}
    />
  );
}
