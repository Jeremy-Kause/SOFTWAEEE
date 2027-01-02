import { apiErrorSchema, apiSuccessSchema, roomsSchema } from "@buywaee/contracts";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/hotels/route";

const { getSession, findRooms } = vi.hoisted(() => ({ getSession: vi.fn(), findRooms: vi.fn() }));
vi.mock("@/lib/auth", () => ({ auth: { api: { getSession } } }));
vi.mock("@buywaee/db", () => ({ db: { room: { findMany: findRooms } } }));

const room = {
  id: "room-griya-family",
  name: "Family Room",
  capacity: 4,
  hotel: {
    name: "Griya Malioboro",
    type: "Hotel",
    area: "Malioboro",
    stars: 3,
    rating: 4.4,
    description: "Dekat Malioboro.",
    facilities: ["Wi-Fi", "Sarapan"],
    checkInTime: "14:00",
    checkOutTime: "12:00",
  },
  nights: [
    { price: 750_000, roomsLeft: 4 },
    { price: 750_000, roomsLeft: 3 },
  ],
};
const call = (query: string) => GET(new Request(`http://localhost/api/hotels?${query}`));

beforeEach(() => {
  findRooms.mockReset();
  getSession.mockReset().mockResolvedValue({ user: { id: "u1" } });
});

describe("GET /api/hotels", () => {
  it("menjawab hasil pencarian sesuai kontrak", async () => {
    findRooms.mockResolvedValueOnce([room]);

    const response = await call("city=yogyakarta&checkIn=2027-02-05&checkOut=2027-02-07&people=4");

    expect(response.status).toBe(200);
    const { data } = apiSuccessSchema(roomsSchema).parse(await response.json());
    expect(data).toMatchObject([{ roomId: "room-griya-family", roomsNeeded: 1, roomsLeft: 3, totalPrice: 1_500_000 }]);
  });

  it.each([
    ["tanpa people", "city=yogyakarta&checkIn=2027-02-05&checkOut=2027-02-07"],
    ["check-out sama dengan check-in", "city=yogyakarta&checkIn=2027-02-05&checkOut=2027-02-05&people=4"],
  ])("menjawab 400 kalau %s", async (_case, query) => {
    const response = await call(query);

    expect(response.status).toBe(400);
    expect(apiErrorSchema.parse(await response.json()).data.code).toBe("VALIDATION_ERROR");
    expect(findRooms).not.toHaveBeenCalled();
  });

  it("menjawab 401 tanpa sesi", async () => {
    getSession.mockResolvedValue(null);

    const response = await call("");

    expect(response.status).toBe(401);
    expect(apiErrorSchema.parse(await response.json()).data.code).toBe("UNAUTHORIZED");
  });
});
