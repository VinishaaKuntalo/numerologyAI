const COMMON = new Set([
  0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33, 44, 55, 66, 77, 88, 99,
  111, 222, 333, 444, 555, 666, 777, 888, 999,
  1010, 1111, 1212, 1234, 4321,
]);

export interface AngelMatch {
  sequence: string;
  positions: number[];
}

/**
 * Heuristic scan for repeating digits / popular angel sequences in arbitrary text or timestamps.
 */
export function findAngelSequences(input: string): AngelMatch[] {
  const digits = input.replace(/\D/g, "");
  const matches: AngelMatch[] = [];

  for (let len = Math.min(6, digits.length); len >= 2; len--) {
    for (let i = 0; i + len <= digits.length; i++) {
      const seq = digits.slice(i, i + len);
      if (isInterestingSequence(seq)) {
        matches.push({ sequence: seq, positions: [i, i + len] });
      }
    }
  }

  return dedupe(matches);
}

function isInterestingSequence(seq: string): boolean {
  if (COMMON.has(Number(seq))) return true;
  const ch = seq[0]!;
  if ([...seq].every((c) => c === ch)) return true;
  // Rising sequence e.g. 123
  let rising = true;
  for (let i = 1; i < seq.length; i++) {
    if (Number(seq[i]) !== Number(seq[i - 1]) + 1) {
      rising = false;
      break;
    }
  }
  return rising;
}

function dedupe(m: AngelMatch[]): AngelMatch[] {
  const seen = new Set<string>();
  return m.filter((x) => {
    const k = x.sequence;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}
