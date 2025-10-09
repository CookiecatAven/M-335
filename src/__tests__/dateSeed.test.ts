import { seedFromDate } from "../lib/promptUtils";

describe("seedFromDate", () => {
  test("returns same seed for same date", () => {
    const d = new Date("2025-03-01T12:34:56.000Z");
    const a = seedFromDate(d);
    const b = seedFromDate(new Date("2025-03-01T00:00:00.000Z"));
    expect(a).toBe(b);
  });

  test("different dates likely produce different seeds", () => {
    const a = seedFromDate(new Date("2025-03-01T00:00:00.000Z"));
    const b = seedFromDate(new Date("2025-03-02T00:00:00.000Z"));
    expect(a).not.toBe(b);
  });
});
