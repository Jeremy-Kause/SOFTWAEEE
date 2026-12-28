import { tripChanges } from "@buywaee/core";
import { describe, expect, it } from "vitest";

const search = {
    from: "jakarta",
    to: "yogyakarta",
    startDate: "2027-02-05",
    endDate: "2027-02-07",
    adults: 2,
    childAges: [8, 5],
};
const TODAY = "2027-01-10";
const labels = (changes: { label: string }[]) => changes.map((change) => change.label);

describe("tripChanges", () => {
    it("mengurangi 1 malam dan menggeser tanggal", () => {
        const changes = tripChanges(search, TODAY);

        expect(labels(changes)).toEqual([
            "Kurangi 1 malam menginap jadi 5–6 Februari",
            "Kurangi 1 malam menginap jadi 6–7 Februari",
            "Berangkat hari Kamis, 4–6 Februari",
            "Berangkat hari Sabtu, 6–8 Februari",
            "Berangkat hari Rabu, 3–5 Februari",
            "Berangkat hari Minggu, 7–9 Februari",
        ]);
        expect(changes[2].search).toEqual({ ...search, startDate: "2027-02-04", endDate: "2027-02-06" });
    });

    it("menawarkan moda dan area lain hanya kalau dibatasi", () => {
        const changes = tripChanges({ ...search, modes: ["TRAIN"], hotelArea: "Malioboro" }, TODAY);

        expect(changes.filter(({ kind }) => kind === "MODE" || kind === "AREA")).toMatchObject([
            { label: "Ganti moda ke bus", search: { modes: ["BUS"], hotelArea: "Malioboro" } },
            { label: "Ganti moda ke pesawat", search: { modes: ["PLANE"], hotelArea: "Malioboro" } },
            { label: "Menginap di luar area Malioboro", search: { modes: ["TRAIN"], hotelArea: undefined } },
        ]);
    });

    it("tidak mengurangi malam kalau hanya menginap 1 malam", () => {
        const changes = tripChanges({ ...search, endDate: "2027-02-06" }, TODAY);

        expect(changes.map(({ kind }) => kind)).not.toContain("NIGHTS");
    });

    it("tidak menggeser keberangkatan ke hari ini atau sebelumnya", () => {
        const changes = tripChanges(search, "2027-02-04");

        expect(labels(changes.filter(({ kind }) => kind === "DATES"))).toEqual([
            "Berangkat hari Sabtu, 6–8 Februari",
            "Berangkat hari Minggu, 7–9 Februari",
        ]);
    });
});
