export function canadianPostalCode(value: unknown): string | null {
  const postal = typeof value === "string" ? value.replace(/\s/g, "").toUpperCase() : "";
  if (!/^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTVWXYZ]\d[ABCEGHJ-NPRSTVWXYZ]\d$/.test(postal)) return null;
  return postal.slice(0, 3) + " " + postal.slice(3);
}
