// Tombol taktil berdimensi (cahaya atas + bayangan + umpan balik tekan scale 0.98) berbasis pola shadcn/ui.
import { cva, type VariantProps } from "class-variance-authority";
import { Slot as SlotPrimitive } from "radix-ui";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex cursor-pointer items-center justify-center font-medium transition-[background-color,border-color,color,transform,box-shadow] duration-150 ease-[var(--ease-out)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40",
  {
    variants: {
      variant: {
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
      },
      size: {
        sm: "h-9 px-3 text-[13px] rounded-[9px] gap-1.5",
        md: "h-10 px-4 text-[13px] rounded-[10px] gap-2",
        lg: "h-12 px-5 text-sm rounded-xl gap-2",
      },
      fullWidth: {
        true: "w-full",
        false: "",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
      fullWidth: false,
    },
  },
);

interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  asChild = false,
  className,
  type = "button",
  ...props
}: ButtonProps) {
  const Comp = asChild ? SlotPrimitive.Root : "button";
  return (
    <Comp
      {...(asChild ? {} : { type })}
      className={cn(buttonVariants({ variant, size, fullWidth }), className)}
      {...props}
    />
  );
}
