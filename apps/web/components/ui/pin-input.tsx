// Enam kotak PIN di atas satu isian asli, jadi tetap bisa ditempel dan dibaca pembaca layar.
"use client";

import { Label } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const LENGTH = 6;

interface PinInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
  error: string | null;
  hint: string;
}

export function PinInput({ value, onChange, disabled, error, hint }: PinInputProps) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor="pin">PIN</Label>
      <div className="group relative">
        <input
          id="pin"
          type="password"
          inputMode="numeric"
          autoComplete="off"
          maxLength={LENGTH}
          disabled={disabled}
          value={value}
          onChange={(event) => onChange(event.target.value.replace(/\D/g, "").slice(0, LENGTH))}
          aria-invalid={error ? true : undefined}
          aria-describedby="pin-note"
          className="absolute inset-0 z-10 size-full cursor-text opacity-0 disabled:cursor-not-allowed"
        />
        <div aria-hidden="true" className="grid grid-cols-6 gap-2">
          {Array.from({ length: LENGTH }, (_, index) => (
            <span
              key={index}
              className={cn(
                "flex h-13 items-center justify-center rounded-lg border border-input bg-background",
                error && "border-2 border-destructive",
                index === Math.min(value.length, LENGTH - 1) &&
                  "group-focus-within:border-primary group-focus-within:ring-3 group-focus-within:ring-ring/30",
                disabled && "border-border bg-muted",
              )}
            >
              {index < value.length ? <span className="size-3 rounded-full bg-foreground" /> : null}
            </span>
          ))}
        </div>
      </div>
      <p
        id="pin-note"
        role={error ? "alert" : undefined}
        className={cn("text-[0.9375rem]", error ? "text-destructive" : "text-muted-foreground")}
      >
        {error ?? hint}
      </p>
    </div>
  );
}
