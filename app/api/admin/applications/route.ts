/* GET /api/admin/applications — pending applications for the adviser's org. */
import { getSession } from "@/lib/session";
import { getPendingApplications } from "@/lib/queries/applications";
import { NextResponse } from "next/server";

export async function GET() {
  const user = await getSession();
  if (!user || user.role !== "adviser") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const apps = await getPendingApplications(user.org_id || 0);
  return NextResponse.json(apps);
}
