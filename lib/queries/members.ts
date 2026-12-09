/* O.M.N.I — member / directory queries (mirror routes/admin members + student directory) */
import { db } from "../db";

export interface MemberRow {
  user_id: number;
  full_name: string;
  email: string;
  avatar: string | null;
  program: string;
  year_level: number;
  contact: string | null;
  college: string | null;
  bio: string | null;
  hobbies: string | null;
  role_title: string;
  joined_at: string;
  is_officer: boolean;
  precedence: number;
}

/* Members of an org, officers first (adviser view). */
export async function getOrgMembers(orgId: number): Promise<MemberRow[]> {
  const [rows] = await db.query(
    `SELECT p.id AS user_id, p.full_name, p.email, p.avatar, p.program, p.year_level,
            p.contact, p.college, p.bio, p.hobbies,
            m.role_title, m.joined_at,
            COALESCE(r.is_officer, 0) AS is_officer,
            COALESCE(r.precedence, 999) AS precedence
     FROM memberships m
     JOIN users p ON p.id = m.user_id
     LEFT JOIN org_roles r ON r.org_id = m.org_id AND r.role_title = m.role_title
     WHERE m.org_id = ?
     ORDER BY precedence ASC, p.full_name ASC`,
    [orgId],
  );
  return rows as MemberRow[];
}

/* Directory for a member of the org (same query, gated by membership). */
export async function getDirectory(orgId: number, viewerId: number): Promise<{ org: any; members: MemberRow[] } | null> {
  // verify viewer is a member
  const [memberCheck] = await db.query(
    "SELECT 1 FROM memberships WHERE org_id = ? AND user_id = ? LIMIT 1",
    [orgId, viewerId],
  );
  if ((memberCheck as any[]).length === 0) return null;

  const [orgRows] = await db.query("SELECT * FROM organizations WHERE id = ?", [orgId]);
  const org = (orgRows as any[])[0];
  if (!org) return null;

  const members = await getOrgMembers(orgId);
  return { org, members };
}

/* Invite a member by email (creates membership row directly, adviser only). */
export async function inviteMember(orgId: number, email: string, roleTitle = "Member"): Promise<number | null> {
  const [profileRows] = await db.query("SELECT id FROM users WHERE email = ? LIMIT 1", [email]);
  const profile = (profileRows as any[])[0];
  if (!profile) return null;
  const [result] = await db.query(
    "INSERT IGNORE INTO memberships (org_id, user_id, role_title) VALUES (?, ?, ?)",
    [orgId, profile.id, roleTitle],
  );
  return Number((result as any).insertId);
}

export async function changeMemberRole(orgId: number, userId: number, roleTitle: string): Promise<void> {
  await db.query(
    "UPDATE memberships SET role_title = ? WHERE org_id = ? AND user_id = ?",
    [roleTitle, orgId, userId],
  );
}

export async function removeMember(orgId: number, userId: number): Promise<void> {
  await db.query("DELETE FROM memberships WHERE org_id = ? AND user_id = ?", [orgId, userId]);
}

/* Officer roles for an org (ordered by precedence). */
export interface OrgRole {
  id: number;
  org_id: number;
  role_title: string;
  precedence: number;
  is_officer: boolean;
}
export async function getOrgRoles(orgId: number): Promise<OrgRole[]> {
  const [rows] = await db.query(
    "SELECT * FROM org_roles WHERE org_id = ? ORDER BY precedence ASC, id ASC",
    [orgId],
  );
  return rows as OrgRole[];
}
