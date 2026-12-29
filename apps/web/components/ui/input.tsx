// Kontrol masukan cekung (inset shadow) berbasis primitif shadcn/ui dengan label ringkas dan galat aksesibel.
import { Label as LabelPrimitive } from "radix-ui";
import type {
  ComponentPropsWithoutRef,
  InputHTMLAttributes,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { cn } from "@/lib/utils";

interface FieldWrapperProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
}

const INPUT_BASE =
  "surface-inset w-full h-10 rounded-[10px] px-3 text-[13px] text-[var(--ink-1)] placeholder:text-[var(--ink-4)] transition-[border-color,box-shadow] duration-150 focus:border-[var(--earth)] focus:shadow-[inset_0_2px_6px_rgba(0,0,0,0.5),0_0_0_3px_rgba(94,166,247,0.14)] focus:outline-none";

export function Label({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof LabelPrimitive.Root>) {
  return (
    <LabelPrimitive.Root
      className={cn("block text-[12px] font-medium text-[var(--ink-2)]", className)}
      {...props}
    />
  );
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(INPUT_BASE, className)} {...props} />;
}

export function InputField({
  id,
  label,
  hint,
  error,
  className,
  ...props
}: FieldWrapperProps & InputHTMLAttributes<HTMLInputElement>) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(error && "!border-[var(--danger-line)]", className)}
        {...props}
      />
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-[11px] text-[var(--danger-ink)]">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-[11px] text-[var(--ink-3)]">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function SelectField({
  id,
  label,
  hint,
  error,
  className,
  children,
  ...props
}: FieldWrapperProps & SelectHTMLAttributes<HTMLSelectElement>) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <select
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(INPUT_BASE, "cursor-pointer", error && "!border-[var(--danger-line)]", className)}
        {...props}
      >
        {children}
      </select>
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-[11px] text-[var(--danger-ink)]">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-[11px] text-[var(--ink-3)]">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function TextareaField({
  id,
  label,
  hint,
  error,
  className,
  ...props
}: FieldWrapperProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <textarea
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          "surface-inset min-h-24 w-full resize-y rounded-[10px] p-3 text-[13px] text-[var(--ink-1)] placeholder:text-[var(--ink-4)] focus:border-[var(--earth)] focus:outline-none",
          error && "!border-[var(--danger-line)]",
          className,
        )}
        {...props}
      />
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-[11px] text-[var(--danger-ink)]">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-[11px] text-[var(--ink-3)]">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
