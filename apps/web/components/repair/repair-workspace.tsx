// Halaman Perbaikan: percakapan dengan asisten di kiri, dampak dan pilihan pengganti di kanan.
"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AgentChatPanel, type ChatSuggestion } from "@/components/chat/agent-chat-panel";
import { WorkspaceLayout, type WorkspaceView } from "@/components/layout/workspace-layout";
import { RepairResultPanel } from "@/components/repair/repair-result-panel";
import { PlanLoading, PlanStatusPage } from "@/components/trip/plan-status-page";
import { Button } from "@/components/ui/button";
import { useAgentChat } from "@/hooks/use-agent-chat";
import { usePlan } from "@/hooks/use-plan";
import { useSession } from "@/hooks/use-session";
import { setUrlParams } from "@/lib/url-params";

const FIRST_REQUEST = "Periksa dampak gangguan pada rencana ini dan susun pilihan perbaikannya.";

const SUGGESTIONS: ChatSuggestion[] = [
  { label: "Jangan naik bus", prompt: "Jangan naik bus. Susun ulang pilihannya tanpa bus." },
  { label: "Jangan sampai malam", prompt: "Carikan pengganti yang tidak tiba malam hari." },
  { label: "Jelaskan dampaknya", prompt: "Jelaskan pesanan mana yang aman dan mana yang terdampak." },
];

export function RepairWorkspace({ planId }: { planId: string }) {
  const searchParams = useSearchParams();
  const { refreshPlans } = useSession();
  const [savedChatId] = useState(() => searchParams.get("chatId"));
  const [view, setView] = useState<WorkspaceView>("RESULT");
  const [text, setText] = useState("");
  const { plan, error, reload, setPlan } = usePlan(planId);
  const hasStarted = useRef(false);

  const { chatId, turns, streaming, sendMessage } = useAgentChat({
    initialChatId: savedChatId,
    planId,
    onPlanId: () => {
      reload();
      void refreshPlans();
    },
  });

  const send = (message: string) => {
    setUrlParams({ chatId, autoRepair: null });
    void sendMessage(message);
  };

  // Docs/API.md endpoint 19: setelah gangguan dipicu, asisten langsung mulai bekerja
  const shouldStart =
    searchParams.get("autoRepair") === "1" && plan?.status === "DISRUPTED" && plan.repairOptions.length === 0;
  useEffect(() => {
    if (!shouldStart || hasStarted.current) return;
    hasStarted.current = true;
    send(FIRST_REQUEST);
  });

  if (error) return <PlanStatusPage title="Perjalanan tidak ditemukan" message={error} />;
  if (!plan) return <PlanLoading />;
  if (plan.status !== "DISRUPTED") {
    return (
      <PlanStatusPage
        title="Semua aman"
        message="Tidak ada pesanan yang terganggu di perjalanan ini."
        action={{ href: `/trips/${planId}`, label: "Lihat perjalanan" }}
      />
    );
  }

  return (
    <WorkspaceLayout
      view={view}
      onViewChange={setView}
      resultLabel="Pilihan"
      chat={
        <div className="flex min-h-0 flex-1 flex-col gap-3">
          <h1 className="title-md flex min-h-13 items-center px-2">Asisten AI</h1>
          <AgentChatPanel
            turns={turns}
            streaming={streaming}
            text={text}
            onTextChange={setText}
            onSend={send}
            suggestions={turns.length ? SUGGESTIONS : [{ label: "Carikan penggantinya", prompt: FIRST_REQUEST }, ...SUGGESTIONS]}
            intro={<p className="text-[1.0625rem]">{plan.disruption?.reason} Saya bisa mengecek dampaknya dan mencarikan pengganti.</p>}
            confirmHref={
              plan.repairOptions[0] && `/trips/${planId}/confirm?mode=repair&optionId=${plan.repairOptions[0].id}`
            }
            extraAction={
              plan.repairOptions.length ? (
                <Button size="sm" onClick={() => setView("RESULT")} className="lg:hidden">
                  Lihat pilihan
                </Button>
              ) : null
            }
          />
        </div>
      }
      result={<RepairResultPanel plan={plan} working={streaming} onUpdated={setPlan} />}
    />
  );
}
