/* O.M.N.I — announcement queries */
import { db } from "../db";

export interface Announcement {
  id: number;
  org_id: number;
  title: string;
  body: string | null;
  kind: "update" | "recruitment";
  closes_on: string | null;
  created_at: string;
  org_name?: string;
  org_color?: string;
}
export async function getAnnouncementsForMember(userId: number, limit: number): Promise<Announcement[]> {
  const [rows] = await db.query(
    `SELECT a.*, o.name AS org_name, o.color AS org_color
     FROM announcements a
     JOIN memberships m ON m.org_id = a.org_id AND m.user_id = ?
     JOIN organizations o ON o.id = a.org_id
     WHERE a.kind = 'update'
     ORDER BY a.created_at DESC, a.id DESC LIMIT ?`,
    [userId, limit],
  );
  return rows as Announcement[];
}

/* All announcements for an org (adviser manager). */
export async function getOrgAnnouncements(orgId: number): Promise<Announcement[]> {
  const [rows] = await db.query(
    "SELECT * FROM announcements WHERE org_id = ? ORDER BY created_at DESC, id DESC",
    [orgId],
  );
  return rows as Announcement[];
}

export async function createAnnouncement(data: {
  orgId: number;
  title: string;
  body: string | null;
  kind: "update" | "recruitment";
  closesOn: string | null;
}): Promise<number> {
  const [result] = await db.query(
    `INSERT INTO announcements
       (org_id, title, body, kind, closes_on)
     VALUES (?, ?, ?, ?, ?)`,
    [data.orgId, data.title, data.body, data.kind, data.closesOn],
  );
  return Number((result as any).insertId);
}

export async function deleteAnnouncement(id: number): Promise<void> {
  await db.query("DELETE FROM announcements WHERE id = ?", [id]);
}

/* Recruitment announcements (public, kind = 'recruitment', not yet closed). */
export async function getRecruitmentAnnouncements(): Promise<Announcement[]> {
  const [rows] = await db.query(
    `SELECT a.*, o.name AS org_name, o.color AS org_color
     FROM announcements a
     JOIN organizations o ON o.id = a.org_id
     WHERE a.kind = 'recruitment'
       AND (a.closes_on IS NULL OR a.closes_on >= CURRENT_DATE)
     ORDER BY a.created_at DESC, a.id DESC`,
  );
  return rows as Announcement[];
}
