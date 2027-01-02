import { apiErrorSchema, apiSuccessSchema, transportsSchema } from "@buywaee/contracts";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/transports/route";

const { getSession, findTransports } = vi.hoisted(() => ({ getSession: vi.fn(), findTransports: vi.fn() }));
vi.mock("@/lib/auth", () => ({ auth: { api: { getSession } } }));
vi.mock("@buywaee/db", () => ({
  db: { transport: { findMany: findTransports }, repairChange: { findMany: async () => [] } },
}));

const train = {
  id: "trn-kn72-20270205",
  mode: "TRAIN",
  operator: "Kereta Nusa",
  code: "KN 72",
  class: "Ekonomi",
  departAt: new Date("2027-02-05T08:00:00+07:00"),
  arriveAt: new Date("2027-02-05T15:00:00+07:00"),
  price: 350_000,
  seatsLeft: 24,
  via: ["Cirebon", "Purwokerto"],
  facilities: ["AC", "Stopkontak"],
  origin: { name: "Stasiun Pasar Senen", city: { utcOffset: 7 } },
  destination: { name: "Stasiun Lempuyangan", city: { utcOffset: 7 } },
};
const trip = "from=jakarta&to=yogyakarta&date=2027-02-05";
const call = (query: string) => GET(new Request(`http://localhost/api/transports?${query}`));

beforeEach(() => {
  findTransports.mockReset();
  getSession.mockReset().mockResolvedValue({ user: { id: "u1" } });
});

describe("GET /api/transports", () => {
  it("menjawab hasil pencarian sesuai kontrak", async () => {
    findTransports.mockResolvedValueOnce([train]);

    const response = await call(`${trip}&people=4&mode=TRAIN`);

    expect(response.status).toBe(200);
    const { data } = apiSuccessSchema(transportsSchema).parse(await response.json());
    expect(data).toMatchObject([{ code: "KN 72", totalPrice: 1_400_000, via: ["Cirebon", "Purwokerto"] }]);
    expect(findTransports.mock.calls[0][0].where.mode).toBe("TRAIN");
  });

  it("menjawab daftar kosong kalau tidak ada keberangkatan", async () => {
    findTransports.mockResolvedValueOnce([]);

    const response = await call("from=jakarta&to=atlantis&date=2030-01-01&people=4");

    expect(response.status).toBe(200);
    expect((await response.json()).data).toEqual([]);
  });

  it.each([
    ["tanpa people", trip],
    ["people kosong", `${trip}&people=`],
    ["people 0", `${trip}&people=0`],
    ["people berupa kata", `${trip}&people=empat`],
    ["moda tidak dikenal", `${trip}&people=4&mode=SHIP`],
    ["tanggal tidak ada di kalender", "from=jakarta&to=yogyakarta&date=2027-02-30&people=4"],
  ])("menjawab 400 kalau %s", async (_case, query) => {
    const response = await call(query);

    expect(response.status).toBe(400);
    expect(apiErrorSchema.parse(await response.json()).data.code).toBe("VALIDATION_ERROR");
    expect(findTransports).not.toHaveBeenCalled();
  });

  it("menjawab 401 tanpa sesi, walaupun query salah", async () => {
    getSession.mockResolvedValue(null);

    const response = await call("");

    expect(response.status).toBe(401);
    expect(apiErrorSchema.parse(await response.json()).data.code).toBe("UNAUTHORIZED");
  });
});
