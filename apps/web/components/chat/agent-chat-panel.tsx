// Percakapan agen AI dengan streaming langkah kerja tool nyata dari POST /api/chat dan kartu mulai cepat.
"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ArrowRightIcon, CheckCircleIcon, LockIcon, OrbitShieldIcon, SendIcon, XCircleIcon } from "@/components/ui/icons";
import type { ChatTurn } from "@/lib/chat-stream";
import { formatRupiah } from "@/lib/format";

export interface PromptChip {
  label: string;
  prompt: string;
  tone?: "default" | "warn";
}

export interface StarterCard {
  route: string;
  title: string;
  meta: string;
  prompt: string;
}

interface AgentChatPanelProps {
  title: string;
  turns: ChatTurn[];
  streaming?: boolean;
  placeholder: string;
  chips: PromptChip[];
  starters?: StarterCard[];
  onSend: (text: string) => void | Promise<void>;
  activePlanId?: string;
  confirmHref?: string;
}

export function AgentChatPanel({
  title,
  turns,
  streaming = false,
  placeholder,
  chips,
  starters,
  onSend,
  activePlanId,
  confirmHref,
}: AgentChatPanelProps) {
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  const lastTurn = turns[turns.length - 1];
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [turns.length, lastTurn?.content, lastTurn?.steps?.length, streaming]);

  const submitMessage = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed || streaming) return;
    setInput("");
    void onSend(trimmed);
  };

  const showStarters = Boolean(starters && starters.length > 0 && turns.length <= 1 && !streaming);

  return (
    <div className="surface-card flex flex-col overflow-hidden rounded-2xl">
      {/* Header ringkas */}
      <div className="flex items-center justify-between gap-3 border-b border-[var(--hairline)] px-4 py-3.5 sm:px-5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--hairline-earth)] bg-[var(--earth-wash)] text-[var(--earth-bright)]">
            <OrbitShieldIcon size={16} />
          </span>
          <h2 className="text-[14px] font-semibold text-[var(--ink-1)]">{title}</h2>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--safe-ink)]">
          <span
            className={`h-1.5 w-1.5 rounded-full ${streaming ? "agent-dot bg-[var(--earth)]" : "bg-[var(--safe-ink)]"}`}
            aria-hidden="true"
          />
          {streaming ? "Agen bekerja…" : "Siap"}
        </span>
      </div>

      {/* Isi percakapan */}
      <div className="min-h-[320px] max-h-[460px] flex-1 space-y-3.5 overflow-y-auto px-4 py-4 sm:px-5" aria-live="polite">
        {turns.map((turn, turnIndex) => {
          const isLiveTurn = streaming && turnIndex === turns.length - 1 && turn.role === "assistant";
          const hasSteps = Boolean(turn.steps && turn.steps.length > 0);
          const doneCount = turn.steps?.filter((s) => s.status === "done").length ?? 0;

          return (
            <div
              key={turn.id}
              className={`flex flex-col gap-1.5 ${turn.role === "user" ? "items-end" : "items-start"}`}
            >
              {hasSteps && turn.steps ? (
                isLiveTurn ? (
                  <div className="surface-inset w-full max-w-[92%] space-y-1.5 rounded-xl p-3 text-[12px] sm:max-w-[88%]">
                    <p className="font-medium text-[var(--earth-bright)]">Langkah kerja agen</p>
                    <ol className="space-y-1.5">
                      {turn.steps.map((step) => (
                        <li key={step.id} className="flex items-center gap-2 text-[12px]">
                          {step.status === "running" ? (
                            <span className="agent-dot h-2 w-2 shrink-0 rounded-full bg-[var(--earth)]" />
                          ) : step.status === "error" ? (
                            <XCircleIcon size={13} className="shrink-0 text-[var(--warn-ink)]" />
                          ) : (
                            <CheckCircleIcon size={13} className="shrink-0 text-[var(--safe-ink)]" />
                          )}
                          <span className={step.status === "running" ? "text-[var(--ink-1)]" : "text-[var(--ink-3)]"}>
                            {step.label}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>
                ) : (
                  <details className="surface-inset w-full max-w-[92%] rounded-xl px-3 py-2 text-[12px] sm:max-w-[88%]">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-medium text-[var(--ink-2)]">
                      <span className="inline-flex items-center gap-1.5">
                        <CheckCircleIcon size={13} className="text-[var(--safe-ink)]" />
                        {doneCount === turn.steps.length
                          ? `${turn.steps.length} langkah pemeriksaan selesai`
                          : `${turn.steps.length} langkah pemeriksaan`}
                      </span>
                      <span className="text-[11px] text-[var(--earth-bright)]">Rincian</span>
                    </summary>
                    <ol className="mt-2 space-y-1 border-t border-[var(--hairline)] pt-2">
                      {turn.steps.map((step) => (
                        <li key={step.id} className="flex items-center gap-2 text-[11px] text-[var(--ink-3)]">
                          <span
                            className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                              step.status === "error" ? "bg-[var(--warn-ink)]" : "bg-[var(--earth)]"
                            }`}
                          />
                          <span>{step.label}</span>
                        </li>
                      ))}
                    </ol>
                  </details>
                )
              ) : null}

              {turn.content || turn.pinWarning || turn.budgetError || isLiveTurn ? (
                <div
                  className={`max-w-[92%] rounded-2xl px-4 py-2.5 text-[13px] leading-relaxed sm:max-w-[86%] ${
                    turn.role === "user"
                      ? "btn-primary-depth rounded-br-sm text-[#f8fbff]"
                      : turn.isError
                        ? "border border-[var(--danger-line)] bg-[var(--danger-wash)] rounded-bl-sm text-[var(--danger-ink)]"
                        : "surface-elevated rounded-bl-sm text-[var(--ink-1)]"
                  }`}
                >
                  {turn.content ? (
                    <p className="whitespace-pre-wrap">{turn.content}</p>
                  ) : isLiveTurn ? (
                    <span className="inline-flex items-center gap-2 text-[12px] text-[var(--ink-3)]">
                      <span className="agent-dot h-2 w-2 rounded-full bg-[var(--earth)]" />
                      Menyusun jawaban…
                    </span>
                  ) : null}

                  {turn.pinWarning ? (
                    <div className="mt-2.5">
                      <Alert tone="danger" title="PIN Tidak Diproses di Chat">
                        Masukkan PIN hanya di halaman Konfirmasi.
                        {confirmHref || activePlanId ? (
                          <div className="mt-2">
                            <Link href={confirmHref ?? `/trips/${activePlanId}/confirm?mode=pay`}>
                              <Button size="sm" variant="soft">
                                <LockIcon size={13} />
                                Buka Konfirmasi
                              </Button>
                            </Link>
                          </div>
                        ) : null}
                      </Alert>
                    </div>
                  ) : null}

                  {turn.budgetError ? (
                    <div className="mt-2.5 space-y-2 rounded-xl border border-[var(--warn-line)] bg-[var(--warn-wash)] p-3 text-[12px]">
                      <p className="tabular font-semibold text-[var(--warn-ink)]">
                        Total termurah: {formatRupiah(turn.budgetError.cheapestTotal)}
                      </p>
                      {turn.budgetError.suggestions.length > 0 ? (
                        <ul className="space-y-1 text-[var(--ink-2)]">
                          {turn.budgetError.suggestions.map((s) => (
                            <li key={s}>• {s}</li>
                          ))}
                        </ul>
                      ) : null}
                      {turn.budgetError.suggestions[0] ? (
                        <button
                          type="button"
                          disabled={streaming}
                          onClick={() => submitMessage(`Coba sesuaikan: ${turn.budgetError?.suggestions[0]}`)}
                          className="btn-secondary-depth mt-1 h-8 cursor-pointer rounded-lg px-2.5 text-[11px] font-medium text-[var(--earth-bright)] disabled:opacity-50"
                        >
                          Terapkan saran pertama
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          );
        })}

        {/* Kartu mulai cepat saat percakapan baru dimulai */}
        {showStarters && starters ? (
          <div className="grid gap-2 pt-2 sm:grid-cols-3">
            {starters.map((s) => (
              <button
                key={s.title}
                type="button"
                onClick={() => submitMessage(s.prompt)}
                className="surface-inset group flex cursor-pointer flex-col justify-between rounded-xl p-3 text-left transition-[border-color,background-color] duration-150 hover:border-[var(--hairline-earth)] hover:bg-[var(--basalt)]"
              >
                <div>
                  <span className="font-mono text-[10px] font-semibold text-[var(--earth-bright)]">{s.route}</span>
                  <p className="mt-1 text-[13px] font-semibold text-[var(--ink-1)]">{s.title}</p>
                  <p className="mt-0.5 text-[11px] text-[var(--ink-3)]">{s.meta}</p>
                </div>
                <span className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-medium text-[var(--earth-bright)]">
                  Coba ini
                  <ArrowRightIcon size={11} className="transition-transform group-hover:translate-x-0.5" />
                </span>
              </button>
            ))}
          </div>
        ) : null}

        <div ref={bottomRef} />
      </div>

      {/* Cip cepat skenario */}
      <div className="border-t border-[var(--hairline)] bg-[var(--basalt)] px-4 py-2.5 sm:px-5">
        <div className="flex gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible">
          {chips.map((chip) => (
            <button
              key={chip.label}
              type="button"
              disabled={streaming}
              onClick={() => submitMessage(chip.prompt)}
              className={`h-8 shrink-0 cursor-pointer rounded-lg border px-2.5 text-[12px] font-medium transition-colors disabled:opacity-50 ${
                chip.tone === "warn"
                  ? "border-[var(--warn-line)] bg-[var(--warn-wash)] text-[var(--warn-ink)]"
                  : "btn-secondary-depth text-[var(--ink-2)] hover:text-[var(--ink-1)]"
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      {/* Input pesan inset */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitMessage(input);
        }}
        className="flex items-center gap-2 border-t border-[var(--hairline)] bg-[var(--basalt)] p-3"
      >
        <label htmlFor="agent-chat-input" className="sr-only">
          Tulis rencana liburan
        </label>
        <input
          id="agent-chat-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={placeholder}
          disabled={streaming}
          className="surface-inset h-10 flex-1 rounded-[10px] px-3 text-[13px] text-[var(--ink-1)] placeholder:text-[var(--ink-4)] focus:border-[var(--earth)] focus:outline-none disabled:opacity-60"
        />
        <Button type="submit" disabled={!input.trim() || streaming} aria-label="Kirim">
          <SendIcon size={14} />
          <span className="hidden sm:inline">{streaming ? "Proses…" : "Kirim"}</span>
        </Button>
      </form>
    </div>
  );
}
