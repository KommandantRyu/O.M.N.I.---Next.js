/* GET /api/admin/events — events for the adviser's org. */
import { getSession } from "@/lib/session";
import { getOrgEvents } from "@/lib/queries/events";
import { NextResponse } from "next/server";

export async function GET() {
  const user = await getSession();
  if (!user || user.role !== "adviser") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const events = await getOrgEvents(user.org_id || 0);
  return NextResponse.json(events);
}
