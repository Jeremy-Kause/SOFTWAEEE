import { apiErrorSchema, errorStatus } from "@buywaee/contracts";
import { describe, expect, it } from "vitest";

describe("bentuk jawaban API", () => {
  it("mengenali bentuk error dan status HTTP-nya", () => {
    const err = { status: "error", message: "PIN salah. Sisa 2 percobaan.", data: { code: "PIN_WRONG", attemptsLeft: 2 } };
    expect(apiErrorSchema.parse(err).data.attemptsLeft).toBe(2);
    expect(errorStatus.PIN_LOCKED).toBe(423);
  });
});
