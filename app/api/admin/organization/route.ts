/* GET /api/admin/organization — the adviser's organization. */
import { getSession } from "@/lib/session";
import { getOrganization } from "@/lib/queries/orgs";
import { NextResponse } from "next/server";

export async function GET() {
  const user = await getSession();
  if (!user || user.role !== "adviser") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const orgId = user.org_id;
  if (!orgId) {
    return NextResponse.json({ error: "No organization" }, { status: 404 });
  }
  const org = await getOrganization(orgId);
  if (!org) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json(org);
}
