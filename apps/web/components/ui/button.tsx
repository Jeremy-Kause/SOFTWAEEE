// Tombol berbasis pola shadcn/ui. Pakai asChild dengan <Link> untuk tautan yang tampil seperti tombol.
import { cva, type VariantProps } from "class-variance-authority";
import { Slot as SlotPrimitive } from "radix-ui";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-transparent text-center font-semibold transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.98] disabled:cursor-not-allowed disabled:border-transparent disabled:bg-border disabled:text-muted-foreground disabled:active:scale-100",
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-foreground hover:bg-foreground",
        outline: "border-primary bg-background text-primary hover:bg-muted hover:text-foreground",
        ghost: "bg-transparent text-primary hover:bg-muted hover:text-foreground",
        inverse: "bg-background text-primary hover:bg-foreground hover:text-background", // di atas biru
        danger: "border-destructive bg-background text-destructive hover:bg-danger-soft",
      },
      size: {
        sm: "min-h-11 px-4 text-[0.9375rem]",
        md: "min-h-12 px-6",
        lg: "min-h-13 px-6 text-[1.0625rem]",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export function Button({ variant, size, asChild = false, className, type = "button", ...props }: ButtonProps) {
  const Comp = asChild ? SlotPrimitive.Root : "button";
  return <Comp {...(asChild ? {} : { type })} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
