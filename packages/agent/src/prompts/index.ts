// Susun system prompt aktif beserta tanggal acuan dan planId yang sedang dibahas.
import { demoNow, toWib } from "@buywaee/core";
import { PROMPT_VERSION, SYSTEM_PROMPT_V4 } from "./v4";

export const ACTIVE_PROMPT_VERSION = PROMPT_VERSION;

type PromptContext = {
  planId?: string | null;
  today?: string;
};

export function buildSystemPrompt({ planId, today = toWib(demoNow()).slice(0, 10) }: PromptContext = {}) {
  const context = [
    `Tanggal hari ini (WIB): ${today}.`,
    "Rentang katalog simulasi yang tersedia: 2027-01-01 sampai 2027-03-31.",
    ...(planId ? [`Rencana yang sedang dibahas memiliki planId: ${planId}.`] : []),
  ];
  return `${SYSTEM_PROMPT_V4}\n\n## Konteks saat ini\n${context.join("\n")}`;
}
