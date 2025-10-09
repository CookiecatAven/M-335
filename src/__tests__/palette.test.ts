import { generatePalette } from "../lib/promptUtils";

const HEX_RE = /^#[0-9A-F]{6}$/;

describe("generatePalette", () => {
  test("returns 5 hex colors by default", () => {
    const colors = generatePalette(12345);
    expect(colors).toHaveLength(5);
    for (const c of colors) expect(c).toMatch(HEX_RE);
  });

  test("is deterministic for the same seed", () => {
    const a = generatePalette(98765);
    const b = generatePalette(98765);
    expect(b).toEqual(a);
  });
});
