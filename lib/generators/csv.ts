/* O.M.N.I — CSV report export, port of /admin/reports/export. */
export function buildCsv(rows: Record<string, unknown>[]): string {
  if (rows.length === 0) return "";
  const headers = Object.keys(rows[0]);
  const esc = (v: unknown): string => {
    const s = String(v == null ? "" : v);
    if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  };
  const headerLine = headers.map(esc).join(",");
  const body = rows.map((r) => headers.map((h) => esc(r[h])).join(","));
  return [headerLine, ...body].join("\n") + "\n";
}
