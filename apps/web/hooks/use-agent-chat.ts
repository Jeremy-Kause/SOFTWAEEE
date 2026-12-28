// Hook percakapan streaming nyata ke POST /api/chat dan riwayat GET /api/chats/:chatId.
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getChatHistory, isApiClientError } from "@/lib/api-client";
import { sendChatStream, uiMessagesToChatTurns, type ChatTurn } from "@/lib/chat-stream";

function createChatId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `chat-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function containsPinAttempt(text: string): boolean {
  return /\b\d{6}\b/.test(text) && /pin|bayar|sandi|kode|setuju/i.test(text);
}

export interface UseAgentChatOptions {
  initialChatId?: string | null;
  planId?: string | null;
  welcomeMessage?: string;
  onPlanId?: (planId: string) => void;
}

export interface UseAgentChatResult {
  chatId: string;
  turns: ChatTurn[];
  streaming: boolean;
  loadingHistory: boolean;
  error: string | null;
  sendMessage: (text: string) => Promise<void>;
  resetChat: () => void;
}

export function useAgentChat({
  initialChatId,
  planId = null,
  welcomeMessage,
  onPlanId,
}: UseAgentChatOptions): UseAgentChatResult {
  const [chatId, setChatId] = useState<string>(() => initialChatId || createChatId());
  const [turns, setTurns] = useState<ChatTurn[]>(() =>
    welcomeMessage
      ? [{ id: "welcome", role: "assistant", content: welcomeMessage, createdAt: new Date().toISOString() }]
      : [],
  );
  const [streaming, setStreaming] = useState(false);
  const [loadedHistoryId, setLoadedHistoryId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const onPlanIdRef = useRef(onPlanId);
  const loadingHistory = Boolean(initialChatId && loadedHistoryId !== initialChatId);

  useEffect(() => {
    onPlanIdRef.current = onPlanId;
  }, [onPlanId]);

  useEffect(() => {
    if (!initialChatId) return;
    const controller = new AbortController();
    void getChatHistory(initialChatId, controller.signal)
      .then((history) => {
        if (controller.signal.aborted) return;
        const loaded = uiMessagesToChatTurns(history.messages);
        if (loaded.length > 0) setTurns(loaded);
        if (history.planId) onPlanIdRef.current?.(history.planId);
      })
      .catch(() => {
        // Riwayat baru mungkin belum tersimpan di server
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadedHistoryId(initialChatId);
      });
    return () => controller.abort();
  }, [initialChatId]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const sendMessage = useCallback(
    async (raw: string) => {
      const trimmed = raw.trim();
      if (!trimmed || streaming) return;

      const nowIso = new Date().toISOString();
      const userTurn: ChatTurn = {
        id: `u-${Date.now()}`,
        role: "user",
        content: trimmed,
        createdAt: nowIso,
      };

      // RULE.md bagian 7 & SPEC.md bagian 5: PIN tidak pernah dikirim ke server percakapan atau log agen
      if (containsPinAttempt(trimmed)) {
        const guardTurn: ChatTurn = {
          id: `a-guard-${Date.now()}`,
          role: "assistant",
          createdAt: nowIso,
          pinWarning: true,
          content:
            "Demi keamanan keluarga, PIN tidak pernah dikirim lewat percakapan agen. Periksa rincian lalu masukkan PIN hanya di halaman Konfirmasi.",
        };
        setTurns((prev) => [...prev, userTurn, guardTurn]);
        return;
      }

      const assistantId = `a-${Date.now() + 1}`;
      const assistantPlaceholder: ChatTurn = {
        id: assistantId,
        role: "assistant",
        content: "",
        createdAt: nowIso,
        steps: [],
      };

      setError(null);
      setStreaming(true);
      setTurns((prev) => [...prev, userTurn, assistantPlaceholder]);

      const controller = new AbortController();
      abortRef.current = controller;

      const updateAssistant = (updater: (turn: ChatTurn) => ChatTurn) => {
        setTurns((prev) => prev.map((turn) => (turn.id === assistantId ? updater(turn) : turn)));
      };

      try {
        await sendChatStream(
          { chatId, planId, message: trimmed, signal: controller.signal },
          {
            onTextDelta: (delta) => {
              updateAssistant((turn) => ({ ...turn, content: turn.content + delta }));
            },
            onToolStart: (step) => {
              updateAssistant((turn) => {
                const existing = turn.steps ?? [];
                if (existing.some((s) => s.id === step.id)) return turn;
                return { ...turn, steps: [...existing, step] };
              });
            },
            onToolDone: (toolCallId, meta) => {
              updateAssistant((turn) => ({
                ...turn,
                steps: (turn.steps ?? []).map((s) =>
                  s.id === toolCallId
                    ? { ...s, status: meta?.status ?? "done", detail: meta?.detail }
                    : s,
                ),
                ...(meta?.budgetError ? { budgetError: meta.budgetError } : {}),
              }));
            },
            onPlanId: (receivedPlanId) => {
              updateAssistant((turn) => ({ ...turn, planId: receivedPlanId }));
              onPlanIdRef.current?.(receivedPlanId);
            },
            onErrorText: (message) => {
              updateAssistant((turn) => ({
                ...turn,
                isError: true,
                content: turn.content ? `${turn.content}\n\n${message}` : message,
              }));
            },
          },
        );
      } catch (err: unknown) {
        if (controller.signal.aborted) return;
        const message = isApiClientError(err)
          ? err.message
          : "Agen sedang bermasalah. Coba lagi, atau cari sendiri lewat halaman Cari dan Pesan.";
        setError(message);
        updateAssistant((turn) => ({
          ...turn,
          isError: true,
          content: turn.content || message,
        }));
      } finally {
        if (!controller.signal.aborted) {
          setStreaming(false);
        }
      }
    },
    [chatId, planId, streaming],
  );

  const resetChat = useCallback(() => {
    abortRef.current?.abort();
    setStreaming(false);
    setError(null);
    setChatId(createChatId());
    setTurns(
      welcomeMessage
        ? [{ id: "welcome", role: "assistant", content: welcomeMessage, createdAt: new Date().toISOString() }]
        : [],
    );
  }, [welcomeMessage]);

  return { chatId, turns, streaming, loadingHistory, error, sendMessage, resetChat };
}
