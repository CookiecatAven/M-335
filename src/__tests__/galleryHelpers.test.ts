import { titleFromIdea } from "../lib/galleryUtils";

describe("titleFromIdea", () => {
  test("uses first up to 3 words", () => {
    expect(titleFromIdea("Katze im Neonstil mit Pastell"))
      .toBe("Katze im Neonstil");
  });

  test("falls back to 'Idee' for empty/whitespace", () => {
    expect(titleFromIdea("")).toBe("Idee");
    expect(titleFromIdea("   ")).toBe("Idee");
  });
});
