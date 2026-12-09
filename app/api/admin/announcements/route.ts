/* GET /api/admin/announcements — announcements for the adviser's org. */
import { getSession } from "@/lib/session";
import { getOrgAnnouncements } from "@/lib/queries/announcements";
import { NextResponse } from "next/server";

export async function GET() {
  const user = await getSession();
  if (!user || user.role !== "adviser") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const announcements = await getOrgAnnouncements(user.org_id || 0);
  return NextResponse.json(announcements);
}
