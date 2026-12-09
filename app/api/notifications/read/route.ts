/* POST /api/notifications/read — mark all notifications as read. */
import { getSession } from "@/lib/session";
import { markAllRead } from "@/lib/queries/notifications";
import { NextResponse } from "next/server";

export async function POST() {
  const user = await getSession();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await markAllRead(user.id);
  return NextResponse.json({ ok: true });
}
