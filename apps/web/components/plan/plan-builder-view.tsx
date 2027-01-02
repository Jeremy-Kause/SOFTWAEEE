// Halaman Asisten AI: percakapan atau formulir di kiri, hasil rancangan dan petanya di kanan.
"use client";

import type { Plan } from "@buywaee/contracts";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AgentChatPanel, type ChatSuggestion } from "@/components/chat/agent-chat-panel";
import { WorkspaceLayout, type WorkspaceView } from "@/components/layout/workspace-layout";
import { BundlePreviewCard } from "@/components/plan/bundle-preview-card";
import { EmptyPlanPanel } from "@/components/plan/empty-plan-panel";
import { QuickBundleForm } from "@/components/plan/quick-bundle-form";
import { Button } from "@/components/ui/button";
import { Tabs } from "@/components/ui/tabs";
import { useAgentChat } from "@/hooks/use-agent-chat";
import { usePlan } from "@/hooks/use-plan";
import { useSession } from "@/hooks/use-session";
import { cityName } from "@/lib/stations";
import { formCities, SAMPLE_FORM } from "@/lib/trip-form";
import { takeTripRequest } from "@/lib/trip-request";
import { setUrlParams } from "@/lib/url-params";

const STARTERS: ChatSuggestion[] = [
  {
    label: "Jogja 5–7 Februari, 4 orang, naik kereta",
    prompt:
      "Aku mau liburan ke Jogja bareng suami dan 2 anak usia 8 dan 5 tahun dari Jakarta, 5–7 Februari 2027, naik kereta, nginap dekat Malioboro. Budget 6 juta.",
  },
  {
    label: "Surabaya, Malang, lalu Bali, 2 orang",
    prompt:
      "Kami berdua dewasa mau liburan dari Jakarta tanggal 5 Februari 2027. Ke Surabaya naik pesawat, lanjut ke Malang naik kereta dan menginap 2 hari, lalu ke Denpasar naik bus dan menginap 3 hari, kemudian kembali ke Jakarta naik pesawat. Budget 10 juta.",
  },
  {
    label: "Labuan Bajo 4 hari, 2 orang",
    prompt: "Liburan ke Labuan Bajo 12–15 Februari 2027 untuk 2 orang dewasa dari Jakarta, naik pesawat, budget 9 juta.",
  },
];

const DRAFT_SUGGESTIONS: ChatSuggestion[] = [
  { label: "Pulang sore saja", prompt: "Pulangnya sore saja." },
  { label: "Hotel bintang 4", prompt: "Ganti hotelnya dengan hotel bintang 4, selama masih masuk budget." },
  { label: "Lebih hemat", prompt: "Cari pilihan transportasi atau hotel yang lebih hemat untuk rencana ini." },
];

export function PlanBuilderView() {
  const searchParams = useSearchParams();
  const { plans, refreshPlans } = useSession();
  const [savedChatId] = useState(() => searchParams.get("chatId"));
  const [planId, setPlanId] = useState(() => searchParams.get("plan"));
  const [input, setInput] = useState<"CHAT" | "FORM">("CHAT");
  const [view, setView] = useState<WorkspaceView>(planId ? "RESULT" : "CHAT");
  const [text, setText] = useState("");
  const [form, setForm] = useState(SAMPLE_FORM);
  const { plan, error, reload, setPlan } = usePlan(planId);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const hasStarted = useRef(false);

  const open = (id: string | null) => {
    setPlanId(id);
    setUrlParams({ plan: id });
  };
  const show = (next: Plan) => {
    setPlan(next);
    open(next.id);
    void refreshPlans();
  };

  const { chatId, turns, streaming, sendMessage, resetChat } = useAgentChat({
    initialChatId: savedChatId,
    planId,
    onPlanId: (id) => {
      if (id === planId) reload();
      else open(id);
      void refreshPlans();
    },
  });

  const send = (message: string) => {
    setUrlParams({ chatId });
    void sendMessage(message);
  };

  // Kalimat dari landing page langsung dikerjakan. Ditunda satu giliran, karena useChat membatalkan kiriman
  // kalau React memasang ulang komponennya (Strict Mode saat pengembangan).
  useEffect(() => {
    if (hasStarted.current) return;
    const timer = setTimeout(() => {
      hasStarted.current = true;
      const request = takeTripRequest();
      if (request) send(request);
    });
    return () => clearTimeout(timer);
  });

  const startOver = () => {
    resetChat();
    setText("");
    setInput("CHAT");
    setView("CHAT");
    setPlanId(null);
    setUrlParams({ chatId: null, plan: null });
  };

  const drafts = plans.filter(({ status }) => status === "DRAFT");
  const hasStartedOver = turns.length === 0 && !planId;

  return (
    <WorkspaceLayout
      view={view}
      onViewChange={setView}
      resultLabel="Rencana"
      chat={
        <div className="flex min-h-0 flex-1 flex-col gap-3">
          <div className="flex min-h-13 items-center justify-between gap-3 px-2">
            <h1 className="title-md">Asisten AI</h1>
            {hasStartedOver ? null : (
              <Button variant="ghost" size="sm" onClick={startOver} className="-mr-2 px-2">
                Mulai baru
              </Button>
            )}
          </div>
          <Tabs
            ariaLabel="Cara menyusun"
            value={input}
            onChange={setInput}
            options={[
              { value: "CHAT", label: "Tulis" },
              { value: "FORM", label: "Isi formulir" },
            ]}
          />
          {input === "FORM" ? (
            <QuickBundleForm
              form={form}
              onChange={setForm}
              onCreated={(created) => {
                show(created);
                setView("RESULT");
              }}
            />
          ) : (
            <AgentChatPanel
              turns={turns}
              streaming={streaming}
              text={text}
              onTextChange={setText}
              onSend={send}
              suggestions={turns.length === 0 && !plan ? STARTERS : plan?.status === "DRAFT" ? DRAFT_SUGGESTIONS : []}
              intro={
                <p className="text-[1.0625rem]">
                  {plan
                    ? "Mau ubah apa dari rencana ini?"
                    : "Halo, mau liburan ke mana? Tulis kota asal dan tujuan, tanggal, jumlah orang beserta usia anak, dan budget."}
                </p>
              }
              confirmHref={plan?.status === "DRAFT" ? `/trips/${plan.id}/confirm` : undefined}
              extraAction={
                plan ? (
                  <Button size="sm" onClick={() => setView("RESULT")} className="lg:hidden">
                    Lihat rencana
                  </Button>
                ) : null
              }
              inputRef={inputRef}
            />
          )}
        </div>
      }
      result={
        plan ? (
          <BundlePreviewCard plan={plan} drafts={drafts} onOpenDraft={open} onUpdated={show} />
        ) : error ? (
          <section className="space-y-4 rounded-3xl bg-sea p-7">
            <h2 className="title-md">Rencana belum bisa dibuka</h2>
            <p>{error}</p>
            <Button onClick={startOver}>Mulai baru</Button>
          </section>
        ) : (
          <EmptyPlanPanel
            route={input === "FORM" ? formCities(form).map(cityName) : []}
            working={streaming}
            drafts={drafts}
            onPickCity={(name) => {
              setView("CHAT");
              setText(`Liburan ke ${name}, `);
              // Menunggu kolom tulisnya tampil lagi di layar sempit
              requestAnimationFrame(() => inputRef.current?.focus());
            }}
            onOpenDraft={open}
          />
        )
      }
    />
  );
}
