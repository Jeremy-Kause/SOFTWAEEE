// Hook percakapan streaming agen berbasis useChat (@ai-sdk/react) untuk POST /api/chat dan GET /api/chats/:chatId.
"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getChatHistory, isApiClientError } from "@/lib/api-client";
import {
  createAgentChatFetch,
  extractLastUserText,
  uiMessagesToChatTurns,
  type ChatTurn,
} from "@/lib/chat-stream";

type AgentMessageMetadata = {
  createdAt?: string;
  pinWarning?: boolean;
  isError?: boolean;
};

type AgentUIMessage = UIMessage<AgentMessageMetadata>;

function createChatId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `chat-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function containsPinAttempt(text: string): boolean {
  return /\b\d{6}\b/.test(text) && /pin|bayar|sandi|kode|setuju/i.test(text);
}

function makeWelcomeMessages(welcomeMessage?: string): AgentUIMessage[] {
  if (!welcomeMessage) return [];
  return [
    {
      id: "welcome",
      role: "assistant",
      parts: [{ type: "text", text: welcomeMessage }],
      metadata: { createdAt: new Date().toISOString() },
    },
  ];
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
  const [loadedHistoryId, setLoadedHistoryId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const onPlanIdRef = useRef(onPlanId);
  const loadingHistory = Boolean(initialChatId && loadedHistoryId !== initialChatId);

  useEffect(() => {
    onPlanIdRef.current = onPlanId;
  }, [onPlanId]);

  const transport = useMemo(
    () =>
      new DefaultChatTransport<AgentUIMessage>({
        api: "/api/chat",
        credentials: "include",
        fetch: createAgentChatFetch(),
        prepareSendMessagesRequest: ({ id, messages, body }) => ({
          body: {
            chatId: id,
            planId: (body as { planId?: string | null } | undefined)?.planId ?? null,
            message: extractLastUserText(messages),
          },
        }),
      }),
    [],
  );

  const initialMessages = useMemo(() => makeWelcomeMessages(welcomeMessage), [welcomeMessage]);

  const {
    messages,
    setMessages,
    sendMessage: chatSendMessage,
    status,
    stop,
    clearError,
  } = useChat<AgentUIMessage>({
    id: chatId,
    transport,
    messages: initialMessages,
    onData: (part) => {
      if (part.type === "data-plan" && part.data && typeof part.data === "object") {
        const receivedPlanId = (part.data as { planId?: unknown }).planId;
        if (typeof receivedPlanId === "string" && receivedPlanId.length > 0) {
          onPlanIdRef.current?.(receivedPlanId);
        }
      }
    },
    onError: (err) => {
      const message = isApiClientError(err)
        ? err.message
        : err.message || "Agen sedang bermasalah. Coba lagi, atau cari sendiri lewat halaman Cari dan Pesan.";
      setError(message);
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (last?.role === "assistant" && last.metadata?.isError) return prev;
        return [
          ...prev,
          {
            id: `a-err-${Date.now()}`,
            role: "assistant",
            parts: [{ type: "text", text: message }],
            metadata: { createdAt: new Date().toISOString(), isError: true },
          },
        ];
      });
    },
  });

  const streaming = status === "submitted" || status === "streaming";

  useEffect(() => {
    if (!initialChatId) return;
    const controller = new AbortController();
    void getChatHistory(initialChatId, controller.signal)
      .then((history) => {
        if (controller.signal.aborted) return;
        if (history.messages.length > 0) {
          setMessages(history.messages as unknown as AgentUIMessage[]);
        }
        if (history.planId) onPlanIdRef.current?.(history.planId);
      })
      .catch(() => {
        // Riwayat baru mungkin belum tersimpan di server
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadedHistoryId(initialChatId);
      });
    return () => controller.abort();
  }, [initialChatId, setMessages]);

  const turns = useMemo(
    () => uiMessagesToChatTurns(messages as unknown as Array<Record<string, unknown>>),
    [messages],
  );

  const sendMessage = useCallback(
    async (raw: string) => {
      const trimmed = raw.trim();
      if (!trimmed || streaming) return;

      const nowIso = new Date().toISOString();

      // RULE.md bagian 7 & SPEC.md bagian 5: PIN tidak pernah dikirim ke server percakapan atau log agen
      if (containsPinAttempt(trimmed)) {
        setMessages((prev) => [
          ...prev,
          {
            id: `u-${Date.now()}`,
            role: "user",
            parts: [{ type: "text", text: trimmed }],
            metadata: { createdAt: nowIso },
          },
          {
            id: `a-guard-${Date.now() + 1}`,
            role: "assistant",
            parts: [
              {
                type: "text",
                text: "Demi keamanan keluarga, PIN tidak pernah dikirim lewat percakapan agen. Periksa rincian lalu masukkan PIN hanya di halaman Konfirmasi.",
              },
            ],
            metadata: { createdAt: nowIso, pinWarning: true },
          },
        ]);
        return;
      }

      setError(null);
      clearError();
      await chatSendMessage({ text: trimmed }, { body: { planId } });
    },
    [chatSendMessage, clearError, planId, setMessages, streaming],
  );

  const resetChat = useCallback(() => {
    void stop();
    setError(null);
    clearError();
    setChatId(createChatId());
  }, [clearError, stop]);

  return { chatId, turns, streaming, loadingHistory, error, sendMessage, resetChat };
}
