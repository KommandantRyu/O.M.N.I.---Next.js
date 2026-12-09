/* GET /api/admin/officers — officer roles for the adviser's org. */
import { getSession } from "@/lib/session";
import { getOrgRoles } from "@/lib/queries/members";
import { NextResponse } from "next/server";

export async function GET() {
  const user = await getSession();
  if (!user || user.role !== "adviser") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const roles = await getOrgRoles(user.org_id || 0);
  return NextResponse.json(roles);
}
