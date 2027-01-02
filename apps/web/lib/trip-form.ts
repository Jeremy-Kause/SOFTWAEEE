// Isi formulir rencana untuk satu atau beberapa kota, pemeriksaannya, dan permintaan ke POST /api/plans/bundle.
import type { BundleRequest, TripLegInput } from "@buywaee/contracts";
import type { MapLeg } from "@/lib/plan-route";
import { cityName, modesBetween, reachableFrom, type TravelMode } from "@/lib/stations";

export const MAX_LEGS = 8;
const MIN_BUDGET = 100_000;

export interface TripForm {
  type: "SINGLE" | "MULTI";
  from: string; // ID kota
  to: string;
  startDate: string;
  endDate: string;
  legs: TripLegInput[]; // beberapa kota; ruas terakhir perjalanan pulang
  adults: number;
  childAges: number[];
  budget: string;
  mode: TravelMode | "";
  hotelArea: string;
  withAttraction: boolean;
}

// Perjalanan contoh yang sama dengan skenario demo (SPEC.md bagian 2)
export const SAMPLE_FORM: TripForm = {
  type: "SINGLE",
  from: "jakarta",
  to: "yogyakarta",
  startDate: "2027-02-05",
  endDate: "2027-02-07",
  legs: [
    { to: "surabaya", nights: 0, mode: "PLANE" },
    { to: "malang", nights: 2, mode: "TRAIN" },
    { to: "denpasar", nights: 3, mode: "BUS" },
    { to: "jakarta", nights: 0, mode: "PLANE" },
  ],
  adults: 2,
  childAges: [8, 5],
  budget: "6000000",
  mode: "",
  hotelArea: "",
  withAttraction: true,
};

export const formCities = ({ type, from, to, legs }: TripForm): string[] =>
  type === "SINGLE" ? [from, to, from] : [from, ...legs.map((leg) => leg.to)];

// Pratinjau ruas peta dari formulir dengan moda sebenarnya per ruas (bukan selalu kereta)
export function formPreviewLegs(form: TripForm): MapLeg[] {
  if (form.type === "SINGLE") {
    const mode = form.mode || modesBetween(form.from, form.to)[0] || "PLANE";
    const fromName = cityName(form.from);
    const toName = cityName(form.to);
    return [
      { from: fromName, to: toName, mode, tone: "primary", label: "" },
      { from: toName, to: fromName, mode, tone: "soft", label: "" },
    ];
  }
  return form.legs.map((leg, i) => {
    const fromId = i === 0 ? form.from : form.legs[i - 1].to;
    const mode = leg.mode ?? modesBetween(fromId, leg.to)[0] ?? "PLANE";
    const isReturn = i > 0 && i === form.legs.length - 1 && leg.to === form.from;
    return { from: cityName(fromId), to: cityName(leg.to), mode, tone: isReturn ? "soft" : "primary", label: "" };
  });
}

const legStart = ({ from, legs }: TripForm, index: number) => (index ? legs[index - 1].to : from);

export const legModes = (form: TripForm, index: number): TravelMode[] =>
  modesBetween(legStart(form, index), form.legs[index].to);

export function formProblem(form: TripForm): string | null {
  const cities = formCities(form);
  const gap = cities.slice(1).findIndex((city, i) => modesBetween(cities[i], city).length === 0);
  if (gap >= 0) {
    const advice =
      form.type === "SINGLE" ? "Singgah dulu di kota lain lewat Beberapa kota." : "Tambahkan kota singgah di antaranya.";
    return `Belum ada rute langsung dari ${cityName(cities[gap])} ke ${cityName(cities[gap + 1])}. ${advice}`;
  }
  if (form.type === "MULTI" && !form.legs.some(({ nights }) => nights > 0)) return "Isi lama menginap di minimal satu kota.";
  return Number(form.budget) >= MIN_BUDGET ? null : "Isi budget untuk semua orang.";
}

// Moda yang dipilih untuk rute lama belum tentu ada di rute baru
const dropInvalidModes = (form: TripForm): TripForm => ({
  ...form,
  legs: form.legs.map(({ mode, ...leg }, i) => (mode && legModes(form, i).includes(mode) ? { ...leg, mode } : leg)),
});

export const updateLeg = (form: TripForm, index: number, change: Partial<TripLegInput>): TripForm =>
  dropInvalidModes({ ...form, legs: form.legs.map((leg, i) => (i === index ? { ...leg, ...change } : leg)) });

export const removeStop = (form: TripForm, index: number): TripForm =>
  dropInvalidModes({ ...form, legs: form.legs.filter((_, i) => i !== index) });

// Kota baru harus tersambung dari kota sebelumnya dan ke kota pulang, supaya rutenya langsung bisa dipakai
export function addStop(form: TripForm): TripForm {
  const last = form.legs.length - 1;
  const [previous, home] = [legStart(form, last), form.legs[last].to];
  const visited = formCities(form);
  const options = (["TRAIN", "PLANE", "BUS"] as const)
    .flatMap((mode) => reachableFrom(mode, previous))
    .filter((city) => city !== home && modesBetween(city, home).length > 0);
  const next = options.find((city) => !visited.includes(city)) ?? options[0];
  if (!next) return form;
  return dropInvalidModes({ ...form, legs: [...form.legs.slice(0, last), { to: next, nights: 2 }, form.legs[last]] });
}

export function toBundleRequest(form: TripForm): BundleRequest {
  const { type, from, to, startDate, endDate, legs, adults, childAges, budget, mode, hotelArea, withAttraction } = form;
  const area = hotelArea.trim();
  return {
    from,
    startDate,
    adults,
    childAges,
    budget: Number(budget),
    ...(withAttraction ? {} : { includeAttraction: false }),
    ...(type === "MULTI"
      ? { legs }
      : { to, endDate, ...(mode ? { modes: [mode] } : {}), ...(area ? { hotelArea: area } : {}) }),
  };
}
