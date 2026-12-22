import { toolInputSchemas } from "@buywaee/contracts";
import { describe, expect, it } from "vitest";

describe("kontrak tool", () => {
  it("memuat tepat 8 tool, tanpa bayar, setujui, tolak, atau refund", () => {
    expect(Object.keys(toolInputSchemas)).toEqual([
      "list_cities",
      "search_transports",
      "search_hotels",
      "search_attractions",
      "create_bundle",
      "get_plan",
      "update_plan",
      "create_repairs",
    ]);
  });

  it("tidak meminta PIN atau userId dari model", () => {
    const keys = Object.values(toolInputSchemas).flatMap((schema) => Object.keys(schema.shape));

    expect(keys.filter((key) => /pin|userId/i.test(key))).toEqual([]);
  });
});
