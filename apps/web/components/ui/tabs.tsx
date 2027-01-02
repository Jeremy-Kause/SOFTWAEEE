// Pilihan berdampingan, misalnya sekali jalan atau pulang pergi, berbasis Radix UI dengan navigasi panah.
"use client";

import { RadioGroup } from "radix-ui";
import { cn } from "@/lib/utils";

interface TabsProps<T extends string> {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
}

export function Tabs<T extends string>({ options, value, onChange, ariaLabel, className }: TabsProps<T>) {
  return (
    <RadioGroup.Root
      aria-label={ariaLabel}
      orientation="horizontal"
      value={value}
      onValueChange={(next) => onChange(next as T)}
      className={cn("flex gap-1 rounded-xl bg-muted p-1", className)}
    >
      {options.map((option) => (
        <RadioGroup.Item
          key={option.value}
          value={option.value}
          className={cn(
            "min-h-11 flex-1 rounded-lg px-4 font-semibold whitespace-nowrap transition-colors",
            option.value === value
              ? "bg-background shadow-[0_1px_4px_rgba(28,43,51,0.16)]"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {option.label}
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}
