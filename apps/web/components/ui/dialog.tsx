// Primitif dialog aksesibel berbasis Radix UI (shadcn/ui) dengan gaya visual Lunar-Earthrise.
"use client";

import { Dialog as DialogPrimitive } from "radix-ui";
import type { ComponentPropsWithoutRef, HTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { CloseIcon } from "./icons";

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogPortal = DialogPrimitive.Portal;
export const DialogClose = DialogPrimitive.Close;

export function DialogOverlay({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      className={cn(
        "modal-backdrop-enter fixed inset-0 z-50 bg-[rgba(5,6,7,0.78)] backdrop-blur-[6px]",
        className,
      )}
      {...props}
    />
  );
}

export function DialogContent({
  className,
  children,
  showCloseButton = true,
  ...props
}: ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & {
  showCloseButton?: boolean;
}) {
  return (
    <DialogPortal>
      <DialogOverlay />
      <div className="pointer-events-none fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4">
        <DialogPrimitive.Content
          className={cn(
            "modal-panel-enter pointer-events-auto relative max-h-[90dvh] w-full overflow-y-auto rounded-t-2xl border border-[var(--hairline-mid)] bg-[var(--crater)] p-5 focus:outline-none sm:max-w-md sm:rounded-2xl sm:p-6",
            className,
          )}
          {...props}
        >
          {children}
          {showCloseButton ? (
            <DialogPrimitive.Close
              aria-label="Tutup dialog"
              className="absolute right-5 top-5 flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[var(--hairline)] text-[var(--ink-3)] transition-colors hover:bg-[var(--ash-hover)] hover:text-[var(--ink-1)] sm:right-6 sm:top-6"
            >
              <CloseIcon size={16} />
            </DialogPrimitive.Close>
          ) : null}
        </DialogPrimitive.Content>
      </div>
    </DialogPortal>
  );
}

export function DialogHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mb-4 space-y-1 pr-12", className)} {...props} />;
}

export function DialogFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className)} {...props} />;
}

export function DialogTitle({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      className={cn("text-base font-semibold text-[var(--ink-1)]", className)}
      {...props}
    />
  );
}

export function DialogDescription({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      className={cn("text-[13px] text-[var(--ink-2)]", className)}
      {...props}
    />
  );
}
