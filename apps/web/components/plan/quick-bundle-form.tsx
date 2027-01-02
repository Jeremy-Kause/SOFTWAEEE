// Formulir rencana tanpa percakapan, untuk satu atau beberapa kota. Hasilnya sama dengan yang disusun asisten.
"use client";

import type { Plan } from "@buywaee/contracts";
import { useState, type FormEvent } from "react";
import { BundleFailureAlert, toFailure, type BundleFailure } from "@/components/plan/bundle-failure-alert";
import { TripLegsEditor } from "@/components/plan/trip-legs-editor";
import { CitySelect } from "@/components/search/city-select";
import { PeoplePicker } from "@/components/search/people-picker";
import { Button } from "@/components/ui/button";
import { InputField, SelectField } from "@/components/ui/input";
import { Tabs } from "@/components/ui/tabs";
import { createBundlePlan } from "@/lib/api-client";
import { formatRupiah, travelModeLabel } from "@/lib/format";
import { addDays, daysBetween } from "@/lib/search-helpers";
import { CATALOG_DATES, modesBetween } from "@/lib/stations";
import { formProblem, toBundleRequest, type TripForm } from "@/lib/trip-form";

interface QuickBundleFormProps {
  form: TripForm;
  onChange: (form: TripForm) => void;
  onCreated: (plan: Plan) => void;
}

export function QuickBundleForm({ form, onChange, onCreated }: QuickBundleFormProps) {
  const [working, setWorking] = useState(false);
  const [failure, setFailure] = useState<BundleFailure | null>(null);
  const isSingle = form.type === "SINGLE";
  const modes = modesBetween(form.from, form.to);

  const edit = (change: Partial<TripForm>) => {
    setFailure(null);
    onChange({ ...form, ...change });
  };
  // Moda yang dipilih untuk rute lama belum tentu ada di rute baru
  const changeRoute = (from: string, to: string) =>
    edit({ from, to, mode: form.mode && modesBetween(from, to).includes(form.mode) ? form.mode : "" });
  const changeStart = (startDate: string) => {
    const endDate = addDays(startDate, daysBetween(form.startDate, form.endDate));
    edit({ startDate, endDate: endDate > CATALOG_DATES.last ? CATALOG_DATES.last : endDate });
  };

  const create = async (next: TripForm) => {
    const problem = formProblem(next);
    if (problem) return setFailure({ message: problem, suggestions: [] });
    setFailure(null);
    setWorking(true);
    try {
      onCreated(await createBundlePlan(toBundleRequest(next)));
    } catch (error: unknown) {
      setFailure(toFailure(error));
    } finally {
      setWorking(false);
    }
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!working) void create(form);
  };
  const applyBudget = (total: number) => {
    const next = { ...form, budget: String(total) };
    onChange(next);
    void create(next);
  };

  return (
    <form onSubmit={submit} className="panel-scroll min-h-0 flex-1 space-y-4 px-2">
      <Tabs
        ariaLabel="Jenis rute"
        value={form.type}
        onChange={(type) => edit({ type })}
        options={[
          { value: "SINGLE", label: "Satu kota" },
          { value: "MULTI", label: "Beberapa kota" },
        ]}
      />

      <CitySelect
        id="f-asal"
        label="Dari"
        value={form.from}
        exclude={isSingle ? [form.to] : [form.legs[0].to]}
        onChange={(from) => changeRoute(from, form.to)}
      />
      {isSingle ? (
        <CitySelect id="f-tujuan" label="Ke" value={form.to} exclude={[form.from]} onChange={(to) => changeRoute(form.from, to)} />
      ) : null}

      <div className="grid grid-cols-2 gap-3">
        <InputField
          id="f-pergi"
          label="Berangkat"
          type="date"
          required
          min={CATALOG_DATES.first}
          max={CATALOG_DATES.last}
          value={form.startDate}
          onChange={(event) => event.target.value && changeStart(event.target.value)}
        />
        {isSingle ? (
          <InputField
            id="f-pulang"
            label="Pulang"
            type="date"
            required
            min={addDays(form.startDate, 1)}
            max={CATALOG_DATES.last}
            value={form.endDate}
            onChange={(event) => event.target.value && edit({ endDate: event.target.value })}
          />
        ) : null}
      </div>

      {isSingle ? null : <TripLegsEditor form={form} onChange={edit} />}

      <PeoplePicker
        id="f-orang"
        label="Siapa saja"
        adults={form.adults}
        childAges={form.childAges}
        onChange={(people) => edit(people)}
      />
      <InputField
        id="f-budget"
        label="Budget untuk semua orang"
        inputMode="numeric"
        autoComplete="off"
        value={form.budget ? formatRupiah(Number(form.budget)) : ""}
        placeholder="Rp6.000.000"
        onChange={(event) => edit({ budget: event.target.value.replace(/\D/g, "").slice(0, 10) })}
      />

      {isSingle ? (
        <div className="grid grid-cols-2 gap-3">
          <SelectField
            id="f-moda"
            label="Naik"
            value={form.mode}
            onChange={(event) => edit({ mode: modes.find((mode) => mode === event.target.value) ?? "" })}
          >
            <option value="">Yang termurah</option>
            {modes.map((mode) => (
              <option key={mode} value={mode}>
                {travelModeLabel(mode)}
              </option>
            ))}
          </SelectField>
          <InputField
            id="f-area"
            label="Area hotel"
            placeholder="Bebas"
            value={form.hotelArea}
            onChange={(event) => edit({ hotelArea: event.target.value })}
          />
        </div>
      ) : null}

      <label className="flex min-h-11 cursor-pointer items-center gap-3 font-medium">
        <input
          type="checkbox"
          checked={form.withAttraction}
          onChange={(event) => edit({ withAttraction: event.target.checked })}
          className="size-5 accent-primary"
        />
        Sertakan tiket wisata
      </label>

      {/* Tombol dan penyebab gagalnya selalu terlihat, walaupun isiannya lebih panjang dari layar */}
      <div className="sticky bottom-0 -mx-2 space-y-3 bg-background px-2 pt-3 pb-2">
        {failure ? <BundleFailureAlert failure={failure} onUseBudget={applyBudget} /> : null}
        <Button type="submit" size="lg" disabled={working} className="w-full">
          {working ? "Menyusun rencana…" : "Susun rencana"}
        </Button>
      </div>
    </form>
  );
}
