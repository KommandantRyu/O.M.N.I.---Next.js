/* GET /api/reports/export — CSV export of org stats. */
import { getSession } from "@/lib/session";
import { getOrgStats } from "@/lib/queries/reports";
import { buildCsv } from "@/lib/generators/csv";
import { NextResponse } from "next/server";

export async function GET() {
  const user = await getSession();
  if (!user || user.role !== "adviser") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rows = await getOrgStats();
  const csv = buildCsv(rows as unknown as Record<string, unknown>[]);

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="omni-reports.csv"',
    },
  });
}
