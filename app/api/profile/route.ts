/* GET /api/profile — current user profile (JSON). */
import { getSession } from "@/lib/session";
import { getUser } from "@/lib/queries/auth";
import { NextResponse } from "next/server";

export async function GET() {
  const user = await getSession();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const full = await getUser(user.id);
  if (!full) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({
    id: full.id,
    full_name: full.full_name,
    email: full.email,
    role: full.role,
    student_id: full.student_id,
    program: full.program,
    year_level: full.year_level,
    contact: full.contact,
    college: full.college,
    bio: full.bio,
    hobbies: full.hobbies,
    avatar: full.avatar,
    profile_complete: full.profile_complete === 1,
    org_id: full.org_id,
    created_at: full.created_at,
  });
}
