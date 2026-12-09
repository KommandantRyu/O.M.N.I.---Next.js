/* GET /api/admin/reports — KPIs and org stats for the adviser. */
import { getSession } from "@/lib/session";
import { getKpis, getOrgStats, getMonthlyGrowth } from "@/lib/queries/reports";
import { NextResponse } from "next/server";

export async function GET() {
  const user = await getSession();
  if (!user || user.role !== "adviser") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const [kpis, stats, growth] = await Promise.all([
    getKpis(),
    getOrgStats(),
    getMonthlyGrowth(6),
  ]);
  return NextResponse.json({ kpis, stats, growth });
}
