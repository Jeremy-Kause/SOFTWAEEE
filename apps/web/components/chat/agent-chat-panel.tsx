// Percakapan dengan asisten: pesan, langkah kerja, saran balasan, dan kolom tulis.
"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode, type Ref } from "react";
import { AgentSteps } from "@/components/chat/agent-steps";
import { RichText } from "@/components/chat/rich-text";
import { Button } from "@/components/ui/button";
import { ArrowUpIcon } from "@/components/ui/icons";
import type { ChatTurn } from "@/lib/chat-stream";
import { formatRupiah } from "@/lib/format";

export interface ChatSuggestion {
  label: string;
  prompt: string;
}

interface AgentChatPanelProps {
  turns: ChatTurn[];
  streaming: boolean;
  text: string;
  onTextChange: (text: string) => void;
  onSend: (text: string) => void;
  suggestions: ChatSuggestion[];
  intro: ReactNode; // tampil sebelum ada percakapan
  confirmHref?: string; // tempat mengisi PIN
  extraAction?: ReactNode;
  inputRef?: Ref<HTMLTextAreaElement>;
}

function AssistantTurn({ turn, isLast, isLive, confirmHref, onSend }: {
  turn: ChatTurn;
  isLast: boolean;
  isLive: boolean;
  confirmHref?: string;
  onSend: (text: string) => void;
}) {
  const isWorking = turn.steps?.some(({ status }) => status === "running");
  return (
    <div className="space-y-3">
      {turn.steps ? <AgentSteps steps={turn.steps} folded={!isLast} /> : null}
      {turn.content ? (
        <div className={turn.isError ? "rounded-xl bg-danger-soft px-4 py-3" : undefined}>
          <RichText text={turn.content} />
        </div>
      ) : isLive && !isWorking ? (
        <p className="flex min-h-6 items-center gap-2.5 text-[0.9375rem] text-muted-foreground">
          <span aria-hidden="true" className="working-dot mx-1 size-3 rounded-full bg-ring" />
          Asisten sedang menjawab
        </p>
      ) : null}

      {turn.pinWarning && confirmHref ? (
        <Button asChild size="sm" variant="outline">
          <Link href={confirmHref}>Buka Konfirmasi</Link>
        </Button>
      ) : null}

      {turn.budgetError && isLast && !isLive ? (
        <div className="space-y-2 rounded-xl bg-muted p-4">
          <p className="font-semibold">Termurah {formatRupiah(turn.budgetError.cheapestTotal)}</p>
          {turn.budgetError.suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => onSend(`Pakai saran ini: ${suggestion}`)}
              className="min-h-11 w-full rounded-lg border bg-background px-4 py-2 text-left text-[0.9375rem] font-medium hover:border-primary hover:text-primary"
            >
              {suggestion}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function AgentChatPanel({
  turns,
  streaming,
  text,
  onTextChange,
  onSend,
  suggestions,
  intro,
  confirmHref,
  extraAction,
  inputRef,
}: AgentChatPanelProps) {
  const logRef = useRef<HTMLDivElement>(null);
  const lastTurn = turns[turns.length - 1];
  // Selama menunggu potongan pertama, jawabannya belum menjadi pesan
  const isWaiting = streaming && lastTurn?.role === "user";

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" });
  }, [turns.length, lastTurn?.content, lastTurn?.steps?.length, streaming]);

  const submit = (message: string) => {
    if (!message.trim() || streaming) return;
    onTextChange("");
    onSend(message);
  };

  return (
    <section aria-label="Percakapan" className="flex min-h-0 flex-1 flex-col gap-3">
      <div
        ref={logRef}
        role="log"
        aria-label="Isi percakapan"
        tabIndex={0}
        className="flex min-h-64 flex-1 flex-col gap-5.5 panel-scroll px-2 pb-2"
      >
        {turns.length === 0 ? intro : null}
        {turns.map((turn, index) =>
          turn.role === "user" ? (
            <p
              key={turn.id}
              className="max-w-[90%] self-end rounded-2xl rounded-br-md bg-primary px-4 py-3 whitespace-pre-wrap text-primary-foreground [overflow-wrap:anywhere]"
            >
              {turn.content}
            </p>
          ) : (
            <AssistantTurn
              key={turn.id}
              turn={turn}
              isLast={index === turns.length - 1}
              isLive={streaming && index === turns.length - 1}
              confirmHref={confirmHref}
              onSend={submit}
            />
          ),
        )}
        {isWaiting ? (
          <p className="flex min-h-6 items-center gap-2.5 text-[0.9375rem] text-muted-foreground">
            <span aria-hidden="true" className="working-dot mx-1 size-3 rounded-full bg-ring" />
            Asisten sedang membaca permintaan Anda
          </p>
        ) : null}

        {streaming ? null : (
          <div className="flex flex-wrap gap-2">
            {suggestions.map(({ label, prompt }) => (
              <button
                key={label}
                type="button"
                onClick={() => submit(prompt)}
                className="min-h-11 rounded-lg border px-4 text-left text-[0.9375rem] font-medium hover:border-primary hover:text-primary"
              >
                {label}
              </button>
            ))}
            {extraAction}
          </div>
        )}
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          submit(text);
        }}
        className="sticky bottom-3 flex items-end gap-2 rounded-2xl border border-input bg-background p-2 pl-4 focus-within:border-primary focus-within:ring-3 focus-within:ring-ring/30"
      >
        <label htmlFor="pesan" className="sr-only">
          Pesan untuk asisten
        </label>
        <textarea
          ref={inputRef}
          id="pesan"
          rows={2}
          maxLength={2000}
          value={text}
          onChange={(event) => onTextChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
            event.preventDefault();
            submit(text);
          }}
          placeholder="Tulis permintaan Anda"
          className="min-w-0 flex-1 resize-none bg-transparent py-1 leading-snug placeholder:text-muted-foreground focus:outline-none"
        />
        <Button type="submit" aria-label="Kirim" disabled={streaming || !text.trim()} className="size-12 rounded-xl px-0">
          <ArrowUpIcon size={22} />
        </Button>
      </form>
    </section>
  );
}
