// Pure helper extracted from GalleryScreen for testing and reuse.
// No React or React Native imports here.

export function titleFromIdea(s: string = "") {
  const clean = s.replace(/\s+/g, " ").trim();
  const words = clean.split(" ");
  return words.slice(0, Math.min(3, words.length)).join(" ") || "Idee";
}
