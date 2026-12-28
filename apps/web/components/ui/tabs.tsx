// Tab tersegmentasi berdimensi dengan tombol aktif timbul di atas jalur cekung.
"use client";

import type { ReactNode } from "react";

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

export function Tabs<T extends string>({ options, value, onChange, ariaLabel, className = "" }: TabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`surface-inset inline-flex w-full gap-1 rounded-xl p-1 sm:w-auto ${className}`}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(option.value)}
            className={`inline-flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 text-[13px] font-medium transition-[background-color,color,box-shadow] duration-150 sm:flex-initial ${
              selected
                ? "btn-secondary-depth text-[var(--ink-1)]"
                : "text-[var(--ink-3)] hover:text-[var(--ink-2)]"
            }`}
          >
            {option.icon}
            <span>{option.label}</span>
            {typeof option.count === "number" ? (
              <span
                className={`tabular rounded px-1.5 py-0.5 text-[11px] ${
                  selected ? "bg-[var(--earth-wash)] text-[var(--earth-bright)]" : "text-[var(--ink-4)]"
                }`}
              >
                {option.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
