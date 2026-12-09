/* GET /api/admin/members — members of the adviser's org. */
import { getSession } from "@/lib/session";
import { getOrgMembers } from "@/lib/queries/members";
import { NextResponse } from "next/server";

export async function GET() {
  const user = await getSession();
  if (!user || user.role !== "adviser") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const members = await getOrgMembers(user.org_id || 0);
  return NextResponse.json(members);
}
