// Pengujian formulir rencana: kota di peta, masalah rute, dan isi permintaan bundle untuk satu atau beberapa kota.
import { bundleRequestSchema } from "@buywaee/contracts";
import { describe, expect, it } from "vitest";
import { addStop, formCities, formProblem, legModes, removeStop, SAMPLE_FORM, toBundleRequest, type TripForm } from "@/lib/trip-form";

const multi = (legs: TripForm["legs"], overrides: Partial<TripForm> = {}): TripForm => ({
  ...SAMPLE_FORM,
  type: "MULTI",
  legs,
  ...overrides,
});
const toBali = multi([
  { to: "surabaya", nights: 0, mode: "PLANE" },
  { to: "malang", nights: 2, mode: "TRAIN" },
  { to: "denpasar", nights: 3, mode: "BUS" },
  { to: "jakarta", nights: 0 },
]);

describe("formCities", () => {
  it("memuat kota berurutan, termasuk kembali ke kota asal", () => {
    expect(formCities(SAMPLE_FORM)).toEqual(["jakarta", "yogyakarta", "jakarta"]);
    expect(formCities(toBali)).toEqual(["jakarta", "surabaya", "malang", "denpasar", "jakarta"]);
  });
});

describe("legModes", () => {
  it("hanya menawarkan moda yang ada di ruas itu", () => {
    expect(legModes(toBali, 0)).toEqual(["TRAIN", "PLANE", "BUS"]);
    expect(legModes(toBali, 2)).toEqual(["BUS"]);
    expect(legModes(toBali, 3)).toEqual(["PLANE"]);
  });
});

describe("formProblem", () => {
  it("tidak ada masalah untuk contoh bawaan satu kota dan beberapa kota", () => {
    expect(formProblem(SAMPLE_FORM)).toBeNull();
    expect(formProblem({ ...SAMPLE_FORM, type: "MULTI" })).toBeNull();
    expect(formProblem(toBali)).toBeNull();
  });

  it("menyebut ruas yang tidak tersambung", () => {
    expect(formProblem({ ...SAMPLE_FORM, from: "malang", to: "jayapura" })).toBe(
      "Belum ada rute langsung dari Malang ke Jayapura. Singgah dulu di kota lain lewat Beberapa kota.",
    );
    expect(formProblem(multi([{ to: "lombok", nights: 2 }, { to: "bandung", nights: 0 }]))).toBe(
      "Belum ada rute langsung dari Lombok ke Bandung. Tambahkan kota singgah di antaranya.",
    );
  });

  it("meminta minimal satu kota untuk menginap dan budget yang masuk akal", () => {
    expect(formProblem(multi([{ to: "surabaya", nights: 0 }, { to: "jakarta", nights: 0 }]))).toBe(
      "Isi lama menginap di minimal satu kota.",
    );
    expect(formProblem({ ...SAMPLE_FORM, budget: "" })).toBe("Isi budget untuk semua orang.");
  });
});

describe("toBundleRequest", () => {
  it("mengirim satu kota dengan moda dan area yang dipilih", () => {
    const request = toBundleRequest({ ...SAMPLE_FORM, mode: "TRAIN", hotelArea: " Malioboro " });

    expect(request).toEqual({
      from: "jakarta",
      to: "yogyakarta",
      startDate: "2027-02-05",
      endDate: "2027-02-07",
      adults: 2,
      childAges: [8, 5],
      budget: 6_000_000,
      modes: ["TRAIN"],
      hotelArea: "Malioboro",
    });
    expect(bundleRequestSchema.safeParse(request).success).toBe(true);
  });

  it("mengirim beberapa kota lewat legs, tanpa tujuan dan tanggal pulang", () => {
    const request = toBundleRequest({ ...toBali, withAttraction: false });

    expect(request).not.toHaveProperty("to");
    expect(request).not.toHaveProperty("endDate");
    expect(request).toMatchObject({ legs: toBali.legs, includeAttraction: false });
    expect(bundleRequestSchema.safeParse(request).success).toBe(true);
  });
});

describe("addStop dan removeStop", () => {
  it("menambah kota sebelum perjalanan pulang, hanya yang tersambung dari kota sebelumnya", () => {
    const longer = addStop(toBali);

    expect(longer.legs).toHaveLength(5);
    expect(longer.legs[4]).toEqual(toBali.legs[3]);
    expect(formProblem(longer)).toBeNull();
  });

  it("menghapus kota dan melepas moda ruas berikutnya yang tidak berlaku lagi", () => {
    const shorter = removeStop(toBali, 1);

    expect(shorter.legs.map(({ to, mode }) => [to, mode])).toEqual([
      ["surabaya", "PLANE"],
      ["denpasar", "BUS"],
      ["jakarta", undefined],
    ]);
    expect(removeStop(toBali, 2).legs[2]).toEqual({ to: "jakarta", nights: 0 });
  });
});
