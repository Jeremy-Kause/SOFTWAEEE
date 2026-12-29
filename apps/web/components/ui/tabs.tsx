// Tab tersegmentasi berdimensi berbasis Radix UI Tabs (shadcn/ui) dengan navigasi keyboard WAI-ARIA.
"use client";

import { Tabs as TabsPrimitive } from "radix-ui";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface TabOption<T extends string> {
  value: T;
  label: string;
  count?: number;
  icon?: ReactNode;
}

interface TabsProps<T extends string> {
  options: TabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
}

export function Tabs<T extends string>({ options, value, onChange, ariaLabel, className }: TabsProps<T>) {
  return (
    <TabsPrimitive.Root
      value={value}
      onValueChange={(nextValue) => onChange(nextValue as T)}
      className="w-full sm:w-auto"
    >
      <TabsPrimitive.List
        aria-label={ariaLabel}
        className={cn("surface-inset inline-flex w-full gap-1 rounded-xl p-1 sm:w-auto", className)}
      >
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <TabsPrimitive.Trigger
              key={option.value}
              value={option.value}
              type="button"
              className={cn(
                "inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 text-[13px] font-medium transition-[background-color,color,box-shadow] duration-150 sm:h-9 sm:flex-initial",
                selected
                  ? "btn-secondary-depth text-[var(--ink-1)]"
                  : "text-[var(--ink-3)] hover:text-[var(--ink-2)]",
              )}
            >
              {option.icon}
              <span>{option.label}</span>
              {typeof option.count === "number" ? (
                <span
                  className={cn(
                    "tabular rounded px-1.5 py-0.5 text-[11px]",
                    selected ? "bg-[var(--earth-wash)] text-[var(--earth-bright)]" : "text-[var(--ink-4)]",
                  )}
                >
                  {option.count}
                </span>
              ) : null}
            </TabsPrimitive.Trigger>
          );
        })}
      </TabsPrimitive.List>
    </TabsPrimitive.Root>
  );
}
