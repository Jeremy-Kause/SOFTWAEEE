// Dialog aksesibel berbasis Radix UI (shadcn/ui). Di ponsel muncul dari bawah layar.
"use client";

import { Dialog as DialogPrimitive } from "radix-ui";
import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";
import { CloseIcon } from "./icons";

export const Dialog = DialogPrimitive.Root;

export function DialogContent({ className, children, ...props }: ComponentPropsWithoutRef<typeof DialogPrimitive.Content>) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="animate-fade-in fixed inset-0 z-50 bg-foreground/60" />
      <div className="pointer-events-none fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
        <DialogPrimitive.Content
          className={cn(
            "animate-rise-in pointer-events-auto relative max-h-[90dvh] w-full panel-scroll rounded-t-3xl bg-popover p-6 text-popover-foreground focus:outline-none sm:max-w-md sm:rounded-3xl",
            className,
          )}
          {...props}
        >
          {children}
          <DialogPrimitive.Close
            aria-label="Tutup"
            className="absolute top-4 right-4 flex size-11 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <CloseIcon size={20} />
          </DialogPrimitive.Close>
        </DialogPrimitive.Content>
      </div>
    </DialogPrimitive.Portal>
  );
}

export function DialogTitle({ className, ...props }: ComponentPropsWithoutRef<typeof DialogPrimitive.Title>) {
  return <DialogPrimitive.Title className={cn("title-md pr-12", className)} {...props} />;
}

export function DialogDescription({ className, ...props }: ComponentPropsWithoutRef<typeof DialogPrimitive.Description>) {
  return <DialogPrimitive.Description className={cn("mt-1 text-muted-foreground", className)} {...props} />;
}
