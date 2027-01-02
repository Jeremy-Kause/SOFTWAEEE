// Isian dan pilihan berlabel, dengan petunjuk dan pesan galat di bawahnya.
import { Label as LabelPrimitive } from "radix-ui";
import type { ComponentPropsWithoutRef, InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface FieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
}

// Dipakai juga oleh pilihan stasiun dan jumlah orang supaya semua isian sama tinggi
export const FIELD_CLASS =
  "min-h-12 w-full rounded-lg border border-input bg-background px-3 text-foreground transition-[border-color,box-shadow] duration-150 focus-visible:border-primary disabled:cursor-not-allowed disabled:border-border disabled:bg-muted disabled:text-muted-foreground";

export function Label({ className, ...props }: ComponentPropsWithoutRef<typeof LabelPrimitive.Root>) {
  return <LabelPrimitive.Root className={cn("block text-[0.9375rem] font-semibold", className)} {...props} />;
}

const describedBy = ({ id, hint, error }: Pick<FieldProps, "id" | "hint" | "error">) =>
  error || hint ? `${id}-note` : undefined;

function Field({ id, label, hint, error, children }: FieldProps & { children: ReactNode }) {
  return (
    <div className="min-w-0 space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error || hint ? (
        <p
          id={`${id}-note`}
          role={error ? "alert" : undefined}
          className={cn("text-[0.9375rem]", error ? "text-destructive" : "text-muted-foreground")}
        >
          {error ?? hint}
        </p>
      ) : null}
    </div>
  );
}

export function InputField({
  id,
  label,
  hint,
  error,
  className,
  ...props
}: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy({ id, hint, error })}
        className={cn(FIELD_CLASS, error && "border-2 border-destructive", className)}
        {...props}
      />
    </Field>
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
}: FieldProps & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <select
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy({ id, hint, error })}
        className={cn(FIELD_CLASS, "cursor-pointer", error && "border-2 border-destructive", className)}
        {...props}
      >
        {children}
      </select>
    </Field>
  );
}
