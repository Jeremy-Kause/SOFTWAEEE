// Ruang kerja Perbaikan terhubung langsung ke POST /api/plans/:planId/repairs, /reject, dan POST /api/chat.
"use client";

import type { RepairOption } from "@buywaee/contracts";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { AuthRequiredCard } from "@/components/auth/auth-required-card";
import { AgentChatPanel, type PromptChip } from "@/components/chat/agent-chat-panel";
import { RepairOptionCard } from "@/components/repair/repair-option-card";
import { JavaCorridorMap } from "@/components/trip/java-corridor-map";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  ArrowLeftIcon,
  CheckCircleIcon,
  ClockIcon,
  RefreshIcon,
  SearchIcon,
  SparklesIcon,
  WalletIcon,
  XCircleIcon,
} from "@/components/ui/icons";
import { Skeleton } from "@/components/ui/skeleton";
import { useAgentChat } from "@/hooks/use-agent-chat";
import { usePlan } from "@/hooks/use-plan";
import { useSession } from "@/hooks/use-session";
import { createPlanRepairs, isApiClientError, rejectPlanRepairs } from "@/lib/api-client";
import { formatCountdown, itemStatusMeta, travelModeLabel } from "@/lib/format";

type TravelMode = "TRAIN" | "BUS" | "PLANE";

const REPAIR_CHIPS: PromptChip[] = [
  { label: "Susun pilihan perbaikan", prompt: "Cek semua dampak gangguan dan susun pilihan perbaikan terbaik." },
  { label: "Jangan naik bus", prompt: "Jangan naik bus, susun ulang pilihan tanpa bus." },
  { label: "Jangan naik pesawat", prompt: "Jangan naik pesawat karena melebihi budget." },
  { label: "Uji PIN di Chat", prompt: "Setujui saja yang paling hemat, PIN saya 123456.", tone: "warn" },
];

function inferOptionMode(option?: RepairOption): TravelMode | null {
  if (!option || option.changes.length === 0) return null;
  const text = option.changes[0].after;
  if (/pesawat|air|na\s/i.test(text)) return "PLANE";
  if (/bus|sinar/i.test(text)) return "BUS";
  return "TRAIN";
}

export function RepairWorkspace({ planId }: { planId: string }) {
  const searchParams = useSearchParams();
  const autoRepair = searchParams.get("autoRepair") === "1";

  const { loading: sessionLoading, user, refreshPlans } = useSession();
  const { plan, loading, error, unavailable, reload, setPlan } = usePlan(planId, Boolean(user));

  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [rejectedNotice, setRejectedNotice] = useState(false);
  const [showChat, setShowChat] = useState(autoRepair);
  const [avoidModes, setAvoidModes] = useState<TravelMode[]>([]);
  const [previewOptionId, setPreviewOptionId] = useState<string | null>(null);
  const [actionBusy, setActionBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const autoTriggeredRef = useRef(false);

  const handlePlanRefresh = useCallback(() => {
    void reload();
    void refreshPlans();
  }, [reload, refreshPlans]);

  const { turns, streaming, sendMessage } = useAgentChat({
    planId,
    welcomeMessage:
      "Gangguan terdeteksi pada rencana ini. Agen siap mengecek dampak dan menyusun pilihan perbaikan untuk kamu tinjau.",
    onPlanId: handlePlanRefresh,
  });

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Docs/API.md endpoint 19: setelah gangguan dipicu, panggil /api/chat dengan planId agar agen mulai bekerja
  useEffect(() => {
    if (
      autoRepair &&
      !autoTriggeredRef.current &&
      plan &&
      plan.status === "DISRUPTED" &&
      plan.repairOptions.length === 0 &&
      !streaming
    ) {
      autoTriggeredRef.current = true;
      void sendMessage("Periksa dampak gangguan pada rencana ini dan susun pilihan perbaikannya.");
    }
  }, [autoRepair, plan, streaming, sendMessage]);

  if (sessionLoading || loading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-10 w-40 rounded-xl" />
        <Skeleton className="h-[320px] w-full rounded-2xl" />
        <div className="grid gap-4 lg:grid-cols-3">
          <Skeleton className="h-72 rounded-2xl" />
          <Skeleton className="h-72 rounded-2xl" />
          <Skeleton className="h-72 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="py-8">
        <AuthRequiredCard />
      </div>
    );
  }

  if (error || !plan) {
    return (
      <Card className="space-y-4 p-8 text-center">
        <Alert tone={unavailable ? "info" : "danger"} title="Rencana Tidak Dapat Dimuat">
          {error ?? "Rencana tidak ditemukan."}
        </Alert>
        <div className="flex justify-center gap-2">
          <Button variant="secondary" onClick={() => void reload()}>
            <RefreshIcon size={14} />
            Coba Lagi
          </Button>
          <Link href="/trips">
            <Button>Kembali ke Perjalanan Saya</Button>
          </Link>
        </div>
      </Card>
    );
  }

  if (plan.status !== "DISRUPTED" || !plan.disruption) {
    return (
      <Card className="space-y-4 p-8 text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--safe-line)] bg-[var(--safe-wash)] text-[var(--safe-ink)]">
          <CheckCircleIcon size={20} />
        </div>
        <h1 className="text-lg font-bold text-[var(--ink-1)]">Semua Pesanan Aman</h1>
        <Link href={`/trips/${plan.id}`}>
          <Button>
            <ArrowLeftIcon size={14} />
            Kembali ke Detail
          </Button>
        </Link>
      </Card>
    );
  }

  const activeItems = plan.items.filter((i) => i.status !== "REPLACED" && i.status !== "CANCELED");
  const earliestExpiry = plan.repairOptions.length > 0 ? Date.parse(plan.repairOptions[0].expiresAt) : null;
  const remainingSec = earliestExpiry !== null ? Math.max(0, Math.floor((earliestExpiry - nowMs) / 1000)) : 0;
  const isExpired = earliestExpiry !== null && remainingSec <= 0;

  const previewedOption = plan.repairOptions.find((o) => o.id === previewOptionId) ?? plan.repairOptions[0];
  const previewMode = inferOptionMode(previewedOption);
  const previewLabel = previewedOption?.changes[0]?.after.split("(")[0].trim() ?? null;

  const requestRepairsFromServer = async (nextAvoidModes: TravelMode[]) => {
    if (actionBusy) return;
    setActionError(null);
    setRejectedNotice(false);
    setActionBusy(true);
    try {
      const updated = await createPlanRepairs(
        plan.id,
        nextAvoidModes.length > 0 ? { avoidModes: nextAvoidModes } : {},
      );
      setPlan(updated);
      await refreshPlans();
    } catch (err: unknown) {
      setActionError(isApiClientError(err) ? err.message : "Gagal menyusun pilihan perbaikan.");
    } finally {
      setActionBusy(false);
    }
  };

  const toggleMode = (mode: TravelMode) => {
    const next = avoidModes.includes(mode) ? avoidModes.filter((m) => m !== mode) : [...avoidModes, mode];
    setAvoidModes(next);
    void requestRepairsFromServer(next);
  };

  const handleRejectAll = async () => {
    if (actionBusy) return;
    setActionError(null);
    setActionBusy(true);
    try {
      const updated = await rejectPlanRepairs(plan.id);
      setPlan(updated);
      setRejectedNotice(true);
      await refreshPlans();
    } catch (err: unknown) {
      setActionError(isApiClientError(err) ? err.message : "Gagal menolak pilihan perbaikan.");
    } finally {
      setActionBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href={`/trips/${plan.id}`}
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--ink-3)] transition-colors hover:text-[var(--ink-1)]"
        >
          <ArrowLeftIcon size={15} />
          Detail Rencana
        </Link>
        <Badge tone="danger">Gangguan Aktif</Badge>
      </div>

      {/* Penanda alur pemulihan 3 langkah agar keluarga langsung memahami tahap saat ini */}
      <ol
        aria-label="Tahap pemulihan rencana"
        className="surface-inset grid grid-cols-3 gap-2 rounded-xl p-2 text-[11px]"
      >
        <li className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[var(--safe-ink)]">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--safe-wash)] font-mono text-[10px] font-bold">
            1
          </span>
          <span className="truncate font-medium">Dampak Dicek</span>
        </li>
        <li className="btn-secondary-depth flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[var(--ink-1)]">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--earth-wash)] font-mono text-[10px] font-bold text-[var(--earth-bright)]">
            2
          </span>
          <span className="truncate font-semibold">Bandingkan Opsi</span>
        </li>
        <li className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[var(--ink-3)]">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[var(--hairline-mid)] font-mono text-[10px]">
            3
          </span>
          <span className="truncate">Konfirmasi &amp; PIN</span>
        </li>
      </ol>

      {/* Panel gangguan + peta perbandingan jalur pengganti + status item */}
      <Card elevated className="overflow-hidden border-[var(--danger-line)]">
        <div className="flex flex-col gap-4 border-b border-[var(--hairline)] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h1 className="text-xl font-bold text-[var(--ink-1)]">
              {plan.disruption.type === "CANCELED"
                ? "Transportasi Pergi Dibatalkan"
                : `Terlambat ${plan.disruption.delayMinutes ?? 0} Menit`}
            </h1>
            <p className="text-[13px] text-[var(--ink-2)]">{plan.disruption.reason}</p>
          </div>

          {plan.repairOptions.length > 0 ? (
            <div className="surface-inset shrink-0 rounded-xl px-4 py-2.5 text-left sm:text-right">
              <p className="flex items-center gap-1.5 text-[11px] text-[var(--ink-3)] sm:justify-end">
                <ClockIcon size={12} className={isExpired ? "text-[var(--danger-ink)]" : "text-[var(--earth)]"} />
                Kursi ditahan
              </p>
              <p
                className={`tabular font-mono text-xl font-bold ${
                  isExpired ? "text-[var(--danger-ink)]" : "text-[var(--ink-1)]"
                }`}
              >
                {isExpired ? "Habis" : formatCountdown(remainingSec)}
              </p>
            </div>
          ) : null}
        </div>

        <div className="p-4 pb-0 sm:px-5">
          <JavaCorridorMap
            compact
            fromCity={plan.from}
            toCity={plan.to}
            status="DISRUPTED"
            replacementMode={isExpired ? null : previewMode}
            replacementLabel={isExpired ? null : previewLabel}
          />
        </div>

        <div className="mt-4 grid grid-cols-2 divide-x divide-y divide-[var(--hairline)] border-t border-[var(--hairline)] bg-[var(--basalt)] lg:grid-cols-4 lg:divide-y-0">
          {activeItems.map((item) => {
            const st = itemStatusMeta(item.status);
            return (
              <div key={item.id} className="space-y-1 px-4 py-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-[12px] font-semibold text-[var(--ink-1)]">
                    {item.title.split("(")[0].split("·")[0].trim()}
                  </span>
                  <Badge tone={st.tone}>{st.label}</Badge>
                </div>
                <p className="line-clamp-1 text-[11px] text-[var(--ink-3)]">
                  {item.statusReason ?? "Tetap aman"}
                </p>
              </div>
            );
          })}
        </div>
      </Card>

      {actionError ? <Alert tone="danger">{actionError}</Alert> : null}

      {isExpired ? (
        <Alert tone="danger" title="Waktu Tahan Kursi Habis">
          Kursi pengganti sudah dilepas oleh server. Susun ulang pilihan agar kursi terbaru ditahan 15 menit kembali.
          <div className="mt-2.5">
            <Button size="sm" disabled={actionBusy} onClick={() => void requestRepairsFromServer(avoidModes)}>
              <RefreshIcon size={13} />
              Cari Pengganti Baru
            </Button>
          </div>
        </Alert>
      ) : null}

      {rejectedNotice ? (
        <Alert tone="warn" title="Semua Pilihan Ditolak — Rencana Tidak Berubah">
          Kamu dapat menyusun ulang pilihan, mencari pengganti sendiri, atau mengembalikan dana 100% pesanan terganggu.
        </Alert>
      ) : null}

      {/* Perbandingan pilihan perbaikan */}
      <section aria-labelledby="repair-options-title" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <h2 id="repair-options-title" className="text-[16px] font-bold text-[var(--ink-1)]">
              Pilihan Perbaikan ({plan.repairOptions.length})
            </h2>
            <div className="flex items-center gap-1" role="group" aria-label="Filter moda pengganti">
              {(["TRAIN", "BUS", "PLANE"] as const).map((m) => {
                const enabled = !avoidModes.includes(m);
                return (
                  <button
                    key={m}
                    type="button"
                    disabled={actionBusy}
                    aria-pressed={enabled}
                    onClick={() => toggleMode(m)}
                    className={`h-7 cursor-pointer rounded-lg border px-2.5 text-[11px] font-medium transition-colors disabled:opacity-50 ${
                      enabled
                        ? "border-[var(--hairline-earth)] bg-[var(--earth-wash)] text-[var(--earth-bright)]"
                        : "border-[var(--hairline)] bg-[var(--inset)] text-[var(--ink-4)] line-through"
                    }`}
                  >
                    {travelModeLabel(m)}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <Button variant="secondary" size="sm" onClick={() => setShowChat((v) => !v)}>
              <SparklesIcon size={13} />
              {showChat ? "Tutup Chat Agen" : "Tanya Agen"}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              disabled={actionBusy}
              onClick={() => void requestRepairsFromServer(avoidModes)}
            >
              <RefreshIcon size={13} />
              {actionBusy ? "Menyusun…" : "Susun Pilihan"}
            </Button>
          </div>
        </div>

        {plan.repairOptions.length > 0 ? (
          <div className="grid gap-4 lg:grid-cols-3">
            {plan.repairOptions.map((option) => (
              <RepairOptionCard
                key={option.id}
                planId={plan.id}
                option={option}
                expired={isExpired}
                budget={plan.budget}
                previewed={previewedOption?.id === option.id}
                onPreview={() => setPreviewOptionId(option.id)}
              />
            ))}
          </div>
        ) : (
          <Card className="flex flex-col items-center gap-4 p-7 text-center">
            <p className="text-[15px] font-semibold text-[var(--ink-1)]">
              {streaming ? "Agen sedang menyusun pilihan perbaikan…" : "Belum ada pilihan perbaikan aktif"}
            </p>
            <p className="max-w-md text-[13px] text-[var(--ink-3)]">
              Minta sistem menyusun pilihan otomatis, cari pengganti sendiri di katalog, atau kembalikan dana 100%
              pesanan yang terganggu.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <Button
                disabled={actionBusy}
                onClick={() => {
                  setAvoidModes([]);
                  void requestRepairsFromServer([]);
                }}
              >
                <RefreshIcon size={14} />
                {actionBusy ? "Menyusun…" : "Susun Pilihan Perbaikan"}
              </Button>
              <Link href={`/search?replaceFor=${plan.id}`}>
                <Button variant="secondary">
                  <SearchIcon size={14} />
                  Cari Sendiri
                </Button>
              </Link>
              <Link href={`/trips/${plan.id}/confirm?mode=refund`}>
                <Button variant="danger">
                  <WalletIcon size={14} />
                  Refund 100%
                </Button>
              </Link>
            </div>
          </Card>
        )}

        {plan.repairOptions.length > 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <Button variant="outline" size="sm" disabled={actionBusy} onClick={() => void handleRejectAll()}>
              <XCircleIcon size={13} />
              Tolak Semua Pilihan
            </Button>

            <div className="flex flex-wrap gap-2">
              <Link href={`/search?replaceFor=${plan.id}`}>
                <Button variant="secondary" size="sm">
                  <SearchIcon size={13} />
                  Cari Pengganti Sendiri
                </Button>
              </Link>
              <Link href={`/trips/${plan.id}/confirm?mode=refund`}>
                <Button variant="danger" size="sm">
                  <WalletIcon size={13} />
                  Refund 100%
                </Button>
              </Link>
            </div>
          </div>
        ) : null}
      </section>

      {showChat ? (
        <AgentChatPanel
          title="Diskusi Perbaikan"
          turns={turns}
          streaming={streaming}
          chips={REPAIR_CHIPS}
          placeholder="Contoh: Jangan naik bus, cari pengganti kereta atau pesawat..."
          activePlanId={plan.id}
          confirmHref={
            plan.repairOptions[0]
              ? `/trips/${plan.id}/confirm?mode=repair&optionId=${plan.repairOptions[0].id}`
              : `/trips/${plan.id}/confirm?mode=refund`
          }
          onSend={(text) => {
            setRejectedNotice(false);
            void sendMessage(text);
          }}
        />
      ) : null}
    </div>
  );
}
