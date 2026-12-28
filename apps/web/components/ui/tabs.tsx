// Tab tersegmentasi berdimensi dengan navigasi keyboard panah WAI-ARIA.
"use client";

import { useRef, type KeyboardEvent, type ReactNode } from "react";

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
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (options.length <= 1) return;
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % options.length;
    else if (event.key === "ArrowLeft") nextIndex = (index - 1 + options.length) % options.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = options.length - 1;

    if (nextIndex !== null) {
      event.preventDefault();
      onChange(options[nextIndex].value);
      buttonRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`surface-inset inline-flex w-full gap-1 rounded-xl p-1 sm:w-auto ${className}`}
    >
      {options.map((option, index) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            ref={(el) => {
              buttonRefs.current[index] = el;
            }}
            type="button"
            role="tab"
            tabIndex={selected ? 0 : -1}
            aria-selected={selected}
            onKeyDown={(e) => handleKeyDown(e, index)}
            onClick={() => onChange(option.value)}
            className={`inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 text-[13px] font-medium transition-[background-color,color,box-shadow] duration-150 sm:h-9 sm:flex-initial ${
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
