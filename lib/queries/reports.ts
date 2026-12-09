/* O.M.N.I — reports queries (mirror routes/admin reports) */
import { db } from "../db";

export interface OrgStat {
  org_id: number;
  org_name: string;
  org_color: string;
  member_count: number;
  event_count: number;
  attendance_rate: number; // 0-100
}

export interface MonthlyGrowth {
  month: string;
  members: number;
}

export async function getOrgStats(): Promise<OrgStat[]> {
  const [rows] = await db.query(
    `SELECT o.id AS org_id, o.name AS org_name, o.color AS org_color,
            COUNT(m.user_id) AS member_count,
            COUNT(e.id) AS event_count
     FROM organizations o
     LEFT JOIN memberships m ON m.org_id = o.id
     LEFT JOIN events e ON e.org_id = o.id
     GROUP BY o.id, o.name, o.color
     ORDER BY o.name`
  );
  const stats = rows as OrgStat[];
  // attendance rate: events with attendance_taken vs total events
  for (const s of stats) {
    const [attRows] = await db.query(
      `SELECT
         COUNT(CASE WHEN e.attendance_taken = 1 THEN 1 END) * 100.0 / NULLIF(COUNT(e.id), 0) AS rate
       FROM events e WHERE e.org_id = ?`,
      [s.org_id],
    );
    s.attendance_rate = Math.round(Number((attRows as any[])[0].rate) || 0);
  }
  return stats;
}

export async function getMonthlyGrowth(months = 6): Promise<MonthlyGrowth[]> {
  const [rows] = await db.query(
    `SELECT DATE_FORMAT(m.joined_at, '%Y-%m') AS month, COUNT(*) AS members
     FROM memberships m
     WHERE m.joined_at >= DATE_SUB(CURDATE(), INTERVAL ? MONTH)
     GROUP BY month
     ORDER BY month ASC`,
    [months],
  );
  return rows as MonthlyGrowth[];
}

export async function getKpis(): Promise<{
  totalOrgs: number;
  totalMembers: number;
  totalEvents: number;
  pendingApplications: number;
}> {
  const [orgs] = await db.query("SELECT COUNT(*) AS c FROM organizations");
  const [members] = await db.query("SELECT COUNT(*) AS c FROM memberships");
  const [events] = await db.query("SELECT COUNT(*) AS c FROM events");
  const [apps] = await db.query("SELECT COUNT(*) AS c FROM applications WHERE status = 'pending'");
  return {
    totalOrgs: Number((orgs as any[])[0].c),
    totalMembers: Number((members as any[])[0].c),
    totalEvents: Number((events as any[])[0].c),
    pendingApplications: Number((apps as any[])[0].c),
  };
}
