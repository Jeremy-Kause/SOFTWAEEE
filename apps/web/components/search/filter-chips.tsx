// Saringan hasil pencarian. Pilihannya diambil dari hasilnya sendiri, jadi berbeda untuk tiap jenis katalog.
import type { FilterGroup } from "@/lib/filters";
import { cn } from "@/lib/utils";

interface FilterChipsProps {
  groups: FilterGroup[];
  selected: string[];
  onChange: (selected: string[]) => void;
}

export function FilterChips({ groups, selected, onChange }: FilterChipsProps) {
  if (!groups.length) return null;

  const toggle = (option: string) =>
    onChange(selected.includes(option) ? selected.filter((value) => value !== option) : [...selected, option]);

  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
      {groups.map(({ label, options }) => (
        <div key={label} role="group" aria-label={label} className="flex flex-wrap items-center gap-2">
          <span className="text-[0.9375rem] text-muted-foreground">{label}</span>
          {options.map((option) => {
            const isOn = selected.includes(option);
            return (
              <button
                key={option}
                type="button"
                aria-pressed={isOn}
                onClick={() => toggle(option)}
                className={cn(
                  "min-h-11 rounded-lg border px-4 text-[0.9375rem] font-medium",
                  isOn ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary hover:text-primary",
                )}
              >
                {option}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
