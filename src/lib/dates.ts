/** Parse YYYY-MM-DD as a calendar date in UTC (deterministic across servers). */
export function parseBirthDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map((x) => Number(x));
  if (!y || !m || !d) throw new Error("Invalid birthDate; expected YYYY-MM-DD");
  return new Date(Date.UTC(y, m - 1, d));
}
