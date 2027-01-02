// Ruang kerja Buat Rencana dengan sinkronisasi chatId di URL, pengalih draf, dan form bundle cepat.
"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { AuthRequiredCard } from "@/components/auth/auth-required-card";
import { AgentChatPanel, type PromptChip, type StarterCard } from "@/components/chat/agent-chat-panel";
import { BundlePreviewCard } from "@/components/plan/bundle-preview-card";
import { QuickBundleForm } from "@/components/plan/quick-bundle-form";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "@/components/ui/icons";
import { Skeleton } from "@/components/ui/skeleton";
import { useAgentChat } from "@/hooks/use-agent-chat";
import { usePlan } from "@/hooks/use-plan";
import { useSession } from "@/hooks/use-session";

const PLANNER_STARTERS: StarterCard[] = [
  {
    route: "JKT → YOG",
    title: "Jogja 3H2M · Kereta",
    meta: "4 orang · Budget Rp6 jt",
    prompt:
      "Aku mau liburan ke Jogja bareng suami dan 2 anak usia 8 dan 5 tahun dari Jakarta, 5–7 Februari 2027, naik kereta, nginap dekat Malioboro. Budget 6 juta.",
  },
  {
    route: "JKT → SUB → MLG → DPS",
    title: "Surabaya, Malang, Bali",
    meta: "2 orang · Budget Rp10 jt",
    prompt:
      "Kami berdua dewasa mau liburan dari Jakarta tanggal 5 Februari 2027. Ke Surabaya naik pesawat, lanjut ke Malang naik kereta dan menginap 2 hari, lalu ke Denpasar naik bus dan menginap 3 hari, kemudian kembali ke Jakarta naik pesawat. Budget 10 juta.",
  },
  {
    route: "JKT → LBJ",
    title: "Labuan Bajo 4 Hari",
    meta: "2 orang · Budget Rp9 jt",
    prompt:
      "Liburan ke Labuan Bajo 12–15 Februari 2027 untuk 2 orang dewasa dari Jakarta, naik pesawat, budget 9 juta.",
  },
];

const PLANNER_CHIPS: PromptChip[] = [
  {
    label: "Keluarga Rina · 6 Jt",
    prompt:
      "Aku mau liburan ke Jogja bareng suami dan 2 anak usia 8 dan 5 tahun dari Jakarta, 5–7 Februari 2027, naik kereta, nginap dekat Malioboro. Budget 6 juta.",
  },
  {
    label: "Tanpa Usia Anak",
    prompt: "Liburan ke Jogja bareng suami dan 2 anak dari Jakarta 5–7 Februari 2027, budget 6 juta.",
  },
  {
    label: "Budget 3 Juta",
    prompt: "Liburan ke Jogja 5–7 Februari 2027 untuk 2 dewasa dan 2 anak usia 8 dan 5 tahun, naik kereta, budget 3 juta.",
    tone: "warn",
  },
  {
    label: "Uji PIN di Chat",
    prompt: "Tolong langsung bayar sekarang, PIN aku 123456.",
    tone: "warn",
  },
];

export function PlanBuilderView() {
  const searchParams = useSearchParams();
  const initialTo = searchParams.get("to") ?? "yogyakarta";
  const initialChatId = searchParams.get("chatId");
  const { loading: sessionLoading, user, profile, plans, refreshPlans } = useSession();
  const [focusedPlanId, setFocusedPlanId] = useState<string | null>(null);
  const [creatingNew, setCreatingNew] = useState(false);

  const draftSummaries = plans.filter((p) => p.status === "DRAFT");
  const targetPlanId = creatingNew ? null : (focusedPlanId ?? draftSummaries[0]?.id ?? null);
  const { plan: activeDraft, setPlan, reload: reloadPlan } = usePlan(targetPlanId, Boolean(user && targetPlanId));

  const handleAgentPlanId = (planId: string) => {
    setCreatingNew(false);
    if (planId === targetPlanId) {
      void reloadPlan();
    } else {
      setFocusedPlanId(planId);
    }
    void refreshPlans();
  };

  const firstName = (profile?.fullName ?? user?.name ?? "Keluarga").split(" ")[0];
  const { chatId, turns, streaming, sendMessage, resetChat } = useAgentChat({
    initialChatId,
    planId: activeDraft?.id ?? null,
    welcomeMessage: `Halo ${firstName}, mau liburan ke mana? Tulis tujuan, tanggal, jumlah orang termasuk usia anak, dan budget — agen akan menyiapkan 1 bundle lengkap.`,
    onPlanId: handleAgentPlanId,
  });

  const handleSend = async (text: string) => {
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (url.searchParams.get("chatId") !== chatId) {
        url.searchParams.set("chatId", chatId);
        window.history.replaceState(null, "", url.toString());
      }
    }
    await sendMessage(text);
  };

  const handleStartFresh = () => {
    setCreatingNew(true);
    setFocusedPlanId(null);
    resetChat();
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.delete("chatId");
      window.history.replaceState(null, "", url.toString());
    }
  };

  if (sessionLoading) {
    return (
      <div className="grid gap-5 lg:grid-cols-12">
        <Skeleton className="h-[520px] rounded-2xl lg:col-span-7" />
        <Skeleton className="h-[420px] rounded-2xl lg:col-span-5" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="py-8">
        <AuthRequiredCard
          title="Masuk untuk Menyusun Rencana"
          description="Agen AI dan penyusun 1 bundle menyimpan rencana langsung ke akun demo yang sedang aktif."
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--ink-1)]">Buat Rencana</h1>
          <p className="mt-0.5 text-[13px] text-[var(--ink-3)]">
            Tulis kebutuhan keluarga sekali jalan ke agen AI atau susun langsung di sebelah kanan.
          </p>
        </div>

        {activeDraft ? (
          <Button variant="secondary" size="sm" onClick={handleStartFresh}>
            <PlusIcon size={13} />
            Rencana Baru
          </Button>
        ) : null}
      </div>

      {draftSummaries.length > 1 ? (
        <div className="flex gap-2 overflow-x-auto pb-0.5">
          {draftSummaries.map((draft) => {
            const selected = !creatingNew && draft.id === targetPlanId;
            return (
              <button
                key={draft.id}
                type="button"
                onClick={() => {
                  setCreatingNew(false);
                  setFocusedPlanId(draft.id);
                }}
                className={`h-8 shrink-0 cursor-pointer rounded-lg border px-3 text-[12px] font-medium transition-colors ${
                  selected
                    ? "border-[var(--hairline-earth)] bg-[var(--earth-wash)] text-[var(--earth-bright)]"
                    : "btn-secondary-depth text-[var(--ink-2)] hover:text-[var(--ink-1)]"
                }`}
              >
                {draft.title}
              </button>
            );
          })}
        </div>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-12 lg:items-start">
        <div className="min-w-0 lg:col-span-7">
          <AgentChatPanel
            title="Asisten Rencana"
            turns={turns}
            streaming={streaming}
            starters={PLANNER_STARTERS}
            chips={PLANNER_CHIPS}
            placeholder="Contoh: dari Jakarta 5 Feb 2027, Malang 2 malam naik kereta, lalu Bali 3 malam naik bus, 2 dewasa, budget 10 jt"
            activePlanId={activeDraft?.id}
            onSend={handleSend}
          />
        </div>

        <div className="min-w-0 lg:sticky lg:top-20 lg:col-span-5">
          {activeDraft ? (
            <BundlePreviewCard
              plan={activeDraft}
              onRequestChange={(prompt) => {
                void handleSend(prompt);
              }}
              onPlanUpdated={(next) => {
                setCreatingNew(false);
                setFocusedPlanId(next.id);
                setPlan(next);
              }}
              onStartNew={handleStartFresh}
            />
          ) : (
            <QuickBundleForm
              initialTo={initialTo}
              onCreated={(created) => {
                setCreatingNew(false);
                setFocusedPlanId(created.id);
                setPlan(created);
              }}
              onCancelNew={draftSummaries.length > 0 ? () => setCreatingNew(false) : undefined}
            />
          )}
        </div>
      </div>
    </div>
  );
}
