/** Classic Chaldean letter values (1–8, no 9). */
const CHALDEAN: Record<string, number> = {
  A: 1,
  I: 1,
  J: 1,
  Q: 1,
  Y: 1,
  B: 2,
  K: 2,
  R: 2,
  C: 3,
  G: 3,
  L: 3,
  S: 3,
  D: 4,
  M: 4,
  T: 4,
  E: 5,
  H: 5,
  N: 5,
  X: 5,
  U: 6,
  V: 6,
  W: 6,
  O: 7,
  Z: 7,
  F: 8,
  P: 8,
};

export function chaldeanValue(ch: string): number {
  return CHALDEAN[ch.toUpperCase()] ?? 0;
}

export function chaldeanStringTotal(s: string): number {
  let t = 0;
  for (const ch of s.toUpperCase()) {
    if (ch >= "A" && ch <= "Z") t += chaldeanValue(ch);
  }
  return t;
}
