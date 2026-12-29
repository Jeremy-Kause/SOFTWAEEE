// Input PIN 6 kotak taktil yang mendukung pengetikan, tempel, dan tombol isi cepat PIN demo.
"use client";

import { useRef, useState } from "react";
import { LockIcon } from "./icons";

interface PinInputProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  error?: string;
  demoHint?: string;
}

export function PinInput({
  id = "pin-input",
  value,
  onChange,
  disabled = false,
  error,
  demoHint = "123456",
}: PinInputProps) {
  const [revealed, setRevealed] = useState(false);
  const [focused, setFocused] = useState(false);
  const hiddenInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (raw: string) => {
    onChange(raw.replace(/\D/g, "").slice(0, 6));
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="flex items-center gap-1.5 text-[12px] font-medium text-[var(--ink-2)]">
          <LockIcon size={14} className="text-[var(--earth)]" />
          PIN Persetujuan
        </label>
        <button
          type="button"
          onClick={() => setRevealed((prev) => !prev)}
          className="cursor-pointer text-[11px] font-medium text-[var(--earth-bright)] hover:underline"
        >
          {revealed ? "Sembunyikan" : "Tampilkan"}
        </button>
      </div>

      {/* 6 sel kotak taktil terhubung ke satu input asli agar tempel, keyboard & pembaca layar mulus */}
      <div className="relative" onClick={() => hiddenInputRef.current?.focus()}>
        <input
          ref={hiddenInputRef}
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          disabled={disabled}
          value={value}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChange={(e) => handleChange(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : `${id}-hint`}
          className="absolute inset-0 z-10 h-full w-full cursor-text opacity-0"
        />

        <div className="grid grid-cols-6 gap-2" aria-hidden="true">
          {Array.from({ length: 6 }, (_, idx) => {
            const char = value[idx];
            const isCurrent = focused && Math.min(value.length, 5) === idx;
            return (
              <div
                key={idx}
                className={`surface-inset flex h-12 items-center justify-center rounded-xl font-mono text-lg font-semibold transition-[border-color,box-shadow] duration-150 ${
                  error
                    ? "!border-[var(--danger-line)]"
                    : isCurrent
                      ? "!border-[var(--earth)] shadow-[inset_0_2px_6px_rgba(0,0,0,0.5),0_0_0_3px_rgba(94,166,247,0.16)]"
                      : char
                        ? "!border-[var(--hairline-strong)]"
                        : ""
                } ${disabled ? "opacity-45" : ""}`}
              >
                {char ? (
                  revealed ? (
                    <span className="text-[var(--ink-1)]">{char}</span>
                  ) : (
                    <span className="h-2.5 w-2.5 rounded-full bg-[var(--ink-1)]" />
                  )
                ) : (
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--ink-4)]/40" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 text-[11px]">
        <span id={`${id}-hint`} className="text-[var(--ink-3)]">
          PIN demo:{" "}
          <button
            type="button"
            disabled={disabled}
            onClick={() => onChange(demoHint)}
            className="cursor-pointer rounded-md border border-[var(--hairline-earth)] bg-[var(--earth-wash)] px-1.5 py-0.5 font-mono text-[var(--earth-bright)] hover:bg-[rgba(94,166,247,0.2)]"
          >
            {demoHint}
          </button>
        </span>
        <span className="tabular font-mono text-[var(--ink-4)]">{value.length}/6</span>
      </div>

      {error ? (
        <p id={`${id}-error`} role="alert" className="text-[11px] font-medium text-[var(--danger-ink)]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
