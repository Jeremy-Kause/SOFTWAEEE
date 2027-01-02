// Hook percakapan streaming agen berbasis useChat (@ai-sdk/react) untuk POST /api/chat dan GET /api/chats/:chatId.
"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getChatHistory, isApiClientError } from "@/lib/api-client";
import {
  CLIENT_PIN_REJECTED_MESSAGE,
  containsClientPin,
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
  // Fallback UUID v4 valid saat crypto.randomUUID tidak tersedia (mis. HTTP non-HTTPS)
  const bytes = new Uint8Array(16);
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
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
      if (containsClientPin(trimmed)) {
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
            parts: [{ type: "text", text: CLIENT_PIN_REJECTED_MESSAGE }],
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
