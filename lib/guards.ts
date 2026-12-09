/* O.M.N.I — page-level guards. Each re-fetches the profile + membership count
 * from the DB, mirroring Express's per-request loadUser. Returns true when the
 * guard passes, false when it fails (caller handles redirects).
 */
import { db } from "./db";
import { getSession } from "./session";

export interface SessionUser {
  id: number;
  name: string;
  role: "student" | "adviser";
  org_id: number | null;
  avatar: string | null;
}

/* Load the session user. Used by middleware and page components. */
export async function loadUser(): Promise<SessionUser | null> {
  return getSession();
}

/* Count of orgs the user belongs to (0 = non-member). */
export async function countOrgs(uid: number): Promise<number> {
  const [rows] = await db.query(
    "SELECT COUNT(*) AS c FROM memberships WHERE user_id = ?",
    [uid],
  );
  return Number((rows as any[])[0].c);
}

/* Has the student completed /student-info? */
export async function hasStudentInfo(uid: number): Promise<boolean> {
  const [rows] = await db.query(
    "SELECT profile_complete FROM users WHERE id = ?",
    [uid],
  );
  return (
    (rows as any[]).length > 0 &&
    Number((rows as any[])[0].profile_complete) === 1
  );
}

/* Where a user lands after signing in. */
export async function homeFor(user: SessionUser): Promise<string> {
  if (user.role === "adviser") return "/admin";
  const complete = await hasStudentInfo(user.id);
  if (!complete) return "/student-info";
  const count = await countOrgs(user.id);
  return count > 0 ? "/student" : "/nonmember";
}

export async function requireAuth(): Promise<boolean> {
  const user = await loadUser();
  return !!user;
}

export async function requireRole(role: "adviser" | "student"): Promise<boolean> {
  const user = await loadUser();
  if (!user) return false;
  return user.role === role;
}

export async function requireNonMember(): Promise<boolean> {
  const user = await loadUser();
  if (!user) return false;
  return (await countOrgs(user.id)) === 0;
}

export async function lockNonMembers(): Promise<boolean> {
  const user = await loadUser();
  if (!user) return false;
  return (await countOrgs(user.id)) > 0;
}

export async function requireStudentInfo(): Promise<boolean> {
  const user = await loadUser();
  if (!user || user.role !== "student") return true;
  return await hasStudentInfo(user.id);
}
