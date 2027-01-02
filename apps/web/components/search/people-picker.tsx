// Jumlah dewasa dan anak beserta usia tiap anak, karena usia menentukan harga dan kursi.
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ChevronDownIcon, MinusIcon, PlusIcon } from "@/components/ui/icons";
import { FIELD_CLASS, Label } from "@/components/ui/input";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { formatPeople } from "@/lib/format";
import { cn } from "@/lib/utils";

const MAX_PEOPLE = 6;
const AGES = Array.from({ length: 18 }, (_, age) => age);

interface People {
  adults: number;
  childAges: number[];
}

interface PeoplePickerProps extends People {
  id: string;
  label: string;
  className?: string;
  onChange: (people: People) => void;
}

function Stepper({
  label,
  hint,
  value,
  canRemove,
  canAdd,
  onStep,
}: {
  label: string;
  hint: string;
  value: number;
  canRemove: boolean;
  canAdd: boolean;
  onStep: (by: 1 | -1) => void;
}) {
  const button =
    "flex size-11 items-center justify-center rounded-lg border border-primary text-primary hover:bg-muted disabled:cursor-not-allowed disabled:border-border disabled:text-muted-foreground/50 disabled:hover:bg-transparent";
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="font-semibold">{label}</p>
        <p className="text-sm text-muted-foreground">{hint}</p>
      </div>
      <div className="flex items-center gap-1">
        <button type="button" aria-label={`Kurangi ${label.toLowerCase()}`} disabled={!canRemove} onClick={() => onStep(-1)} className={button}>
          <MinusIcon size={18} />
        </button>
        <span aria-live="polite" className="figures w-9 text-center text-lg font-semibold">
          {value}
        </span>
        <button type="button" aria-label={`Tambah ${label.toLowerCase()}`} disabled={!canAdd} onClick={() => onStep(1)} className={button}>
          <PlusIcon size={18} />
        </button>
      </div>
    </div>
  );
}

export function PeoplePicker({ id, label, adults, childAges, className, onChange }: PeoplePickerProps) {
  // Dikirim sekali saat panelnya ditutup, supaya harga tidak dihitung ulang tiap ketukan
  const [edited, setEdited] = useState<People | null>(null);
  const { adults: grownUps, childAges: ages } = edited ?? { adults, childAges };
  const canAdd = grownUps + ages.length < MAX_PEOPLE;

  return (
    <div className={cn("min-w-0 space-y-1.5", className)}>
      <Label htmlFor={id}>{label}</Label>
      <Popover
        open={edited !== null}
        onOpenChange={(open) => {
          if (open) return setEdited({ adults, childAges });
          if (edited && JSON.stringify(edited) !== JSON.stringify({ adults, childAges })) onChange(edited);
          setEdited(null);
        }}
      >
        <PopoverTrigger id={id} className={cn(FIELD_CLASS, "flex min-h-15 items-center justify-between gap-2 text-left")}>
          <span className="truncate">{formatPeople(grownUps, ages)}</span>
          <ChevronDownIcon size={18} className="text-muted-foreground" />
        </PopoverTrigger>
        <PopoverContent className="space-y-4">
          <Stepper
            label="Dewasa"
            hint="18 tahun ke atas"
            value={grownUps}
            canRemove={grownUps > 1}
            canAdd={canAdd}
            onStep={(by) => setEdited({ adults: grownUps + by, childAges: ages })}
          />
          <Stepper
            label="Anak"
            hint="Di bawah 3 tahun gratis, dipangku"
            value={ages.length}
            canRemove={ages.length > 0}
            canAdd={canAdd}
            onStep={(by) => setEdited({ adults: grownUps, childAges: by > 0 ? [...ages, 7] : ages.slice(0, -1) })}
          />
          {ages.length ? (
            <div className="grid grid-cols-2 gap-2">
              {ages.map((age, index) => (
                <label key={index} className="space-y-1 text-sm">
                  <span className="text-muted-foreground">Usia anak {index + 1}</span>
                  <select
                    value={age}
                    onChange={(event) =>
                      setEdited({ adults: grownUps, childAges: ages.map((old, i) => (i === index ? Number(event.target.value) : old)) })
                    }
                    className={cn(FIELD_CLASS, "cursor-pointer text-base")}
                  >
                    {AGES.map((option) => (
                      <option key={option} value={option}>
                        {option === 0 ? "Di bawah 1 tahun" : `${option} tahun`}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
          ) : null}
          {canAdd ? null : <p className="text-sm text-muted-foreground">Paling banyak {MAX_PEOPLE} orang.</p>}
          <PopoverClose asChild>
            <Button size="sm" className="w-full">
              Selesai
            </Button>
          </PopoverClose>
        </PopoverContent>
      </Popover>
    </div>
  );
}
