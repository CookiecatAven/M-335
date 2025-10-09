// Pure helpers extracted from PromptOfDayScreen for testing and reuse.
// No React or React Native imports here.

export function seedFromDate(d: Date) {
  const yyyy = d.getFullYear();
  const mm = d.getMonth() + 1;
  const dd = d.getDate();
  let s = yyyy * 10000 + mm * 100 + dd;
  s ^= 0x9e3779b9;
  return s >>> 0;
}

function mulberry32(seed: number) {
  let t = seed >>> 0;
  return function () {
    t += 0x6D2B79F5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function hslToHex(h: number, s: number, l: number): string {
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const c = l - a * Math.max(-1, Math.min(k - 3, Math.min(9 - k, 1)));
    return Math.round(255 * c).toString(16).padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
}

export function generatePalette(seed: number, count = 5) {
  const rnd = mulberry32(seed);
  const baseHue = Math.floor(rnd() * 360);
  const arr: string[] = [];
  for (let i = 0; i < count; i++) {
    const hue = (baseHue + Math.floor(rnd() * 50) - 25 + i * (360 / count)) % 360;
    const sv = 0.50 + rnd() * 0.35; // 50–85 %
    const lv = 0.42 + rnd() * 0.28; // 42–70 %
    arr.push(hslToHex((hue + 360) % 360, sv, lv));
  }
  return arr;
}

export function sanitize(s: string) {
  return s.replace(/\s+/g, " ").replace(/^[\"'«»„”“]+|[\"'«»„”“]+$/g, "").trim();
}
