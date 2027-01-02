// Pilih hari berwisata dari hari perjalanan, lengkap dengan yang sudah terjadwal di hari itu.
import { formatClock, formatDay } from "@/lib/format";
import { findPick, visitTimes, type TripDraft } from "@/lib/trip-draft";
import { cn } from "@/lib/utils";

interface VisitDayPickerProps {
  draft: TripDraft;
  days: string[];
  value: string;
  onChange: (day: string) => void;
}

function agenda(draft: TripDraft, day: string): string {
  const arriveAt = findPick(draft, "OUTBOUND")?.item.arriveAt;
  const leaveAt = findPick(draft, "RETURN")?.item.departAt;
  const visits = draft.picks.flatMap((pick) =>
    pick.kind === "ATTRACTION" && pick.date === day
      ? [`${pick.item.name} ${formatClock(visitTimes(pick.item, day).startAt)}`]
      : [],
  );
  return (
    [
      ...(arriveAt?.startsWith(day) ? [`Tiba ${formatClock(arriveAt)}`] : []),
      ...visits,
      ...(leaveAt?.startsWith(day) ? [`Pulang ${formatClock(leaveAt)}`] : []),
    ].join(", ") || "Masih kosong"
  );
}

export function VisitDayPicker({ draft, days, value, onChange }: VisitDayPickerProps) {
  return (
    <fieldset className="min-w-0 space-y-1.5">
      <legend className="text-[0.9375rem] font-semibold">Tanggal kunjungan</legend>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {days.map((day) => (
          <button
            key={day}
            type="button"
            aria-pressed={day === value}
            onClick={() => onChange(day)}
            className={cn(
              "min-h-15 max-w-64 min-w-34 shrink-0 rounded-lg border px-4 py-1.5 text-left leading-tight",
              day === value ? "border-primary bg-primary text-primary-foreground" : "border-input hover:border-primary",
            )}
          >
            <span className="block font-semibold">{formatDay(day)}</span>
            <span className={cn("block truncate text-sm", day === value ? undefined : "text-muted-foreground")}>
              {agenda(draft, day)}
            </span>
          </button>
        ))}
      </div>
    </fieldset>
  );
}
