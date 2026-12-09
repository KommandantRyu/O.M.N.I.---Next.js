/* O.M.N.I — organization queries (mirror routes/portal + admin org editor) */
import { db } from "../db";
import { OrgColor } from "../utils";

export interface Organization {
  id: number;
  name: string;
  description: string | null;
  category: string;
  tags: string;
  eligibility: string;
  color: OrgColor;
  logo_img: string;
  logo_style: string;
  meeting_schedule: string;
  satisfaction: string;
  created_at: string;
}

/* All organizations (for discover), optional category filter. */
export async function listOrganizations(category?: string): Promise<Organization[]> {
  let sql = "SELECT * FROM organizations";
  const params: any[] = [];
  if (category && category !== "all") {
    sql += " WHERE category = ?";
    params.push(category);
  }
  sql += " ORDER BY name";
  const [rows] = await db.query(sql, params);
  return rows as Organization[];
}

/* Categories present in the org table (for chips). */
export async function listCategories(): Promise<string[]> {
  const [rows] = await db.query("SELECT DISTINCT category FROM organizations ORDER BY category");
  return (rows as { category: string }[]).map((r) => r.category);
}

/* Single org by id. */
export async function getOrganization(id: number): Promise<Organization | null> {
  const [rows] = await db.query("SELECT * FROM organizations WHERE id = ?", [id]);
  const list = rows as Organization[];
  return list.length ? list[0] : null;
}

/* Orgs the user is a member of, with joined_at and role_title. */
export interface MembershipWithOrg extends Organization {
  joined_at: string;
  role_title: string;
}
export async function listMyMemberships(userId: number): Promise<MembershipWithOrg[]> {
  const [rows] = await db.query(
    `SELECT o.*, m.joined_at, m.role_title
     FROM memberships m
     JOIN organizations o ON o.id = m.org_id
     WHERE m.user_id = ?
     ORDER BY m.joined_at DESC`,
    [userId],
  );
  return rows as MembershipWithOrg[];
}

/* Upsert organization (adviser editor). */
export async function upsertOrganization(data: {
  id?: number;
  name: string;
  description: string;
  category: string;
  tags: string;
  eligibility: string;
  color: OrgColor;
  meeting_schedule: string;
}): Promise<number> {
  if (data.id) {
    await db.query(
      `UPDATE organizations
       SET name=?, description=?, category=?, tags=?, eligibility=?, color=?, meeting_schedule=?
       WHERE id=?`,
      [
        data.name, data.description, data.category, data.tags,
        data.eligibility, data.color, data.meeting_schedule, data.id,
      ],
    );
    return data.id;
  }
  const [result] = await db.query(
    `INSERT INTO organizations
       (name, description, category, tags, eligibility, color, logo_img, logo_style, meeting_schedule)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'dark', ?)`,
    [
      data.name, data.description, data.category, data.tags,
      data.eligibility, data.color, data.name.charAt(0).toUpperCase(), data.meeting_schedule,
    ],
  );
  return Number((result as any).insertId);
}

/* Delete organization (adviser). */
export async function deleteOrganization(id: number): Promise<void> {
  await db.query("DELETE FROM organizations WHERE id = ?", [id]);
}

/* Number of upcoming (published) events for an org. */
export async function upcomingEventCount(orgId: number): Promise<number> {
  const [rows] = await db.query(
    `SELECT COUNT(*) AS c FROM events
     WHERE org_id = ? AND status = 'published' AND event_date >= CURRENT_DATE`,
    [orgId],
  );
  return Number((rows as any[])[0].c);
}
