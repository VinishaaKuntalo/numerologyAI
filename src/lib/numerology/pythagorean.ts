const PYTHAGOREAN: Record<string, number> = (() => {
  const map: Record<string, number> = {};
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  for (let i = 0; i < letters.length; i++) {
    map[letters[i]!] = (i % 9) + 1;
  }
  return map;
})();

export function pythagoreanValue(ch: string): number {
  const u = ch.toUpperCase();
  return PYTHAGOREAN[u] ?? 0;
}

export function pythagoreanStringTotal(s: string): number {
  let t = 0;
  for (const ch of s.toUpperCase()) {
    if (ch >= "A" && ch <= "Z") t += pythagoreanValue(ch);
  }
  return t;
}

const VOWELS = new Set(["A", "E", "I", "O", "U"]);

export function partitionNameForSoulAndPersonality(name: string): {
  vowels: string;
  consonants: string;
} {
  let vowels = "";
  let consonants = "";
  const upper = name.toUpperCase();
  for (const ch of upper) {
    if (!(ch >= "A" && ch <= "Z")) continue;
    if (VOWELS.has(ch)) vowels += ch;
    else consonants += ch;
  }
  return { vowels, consonants };
}
