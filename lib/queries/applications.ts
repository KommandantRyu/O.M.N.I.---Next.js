/* O.M.N.I — application queries (mirror routes/apply + student/applications) */
import { db } from "../db";

export interface Application {
  id: number;
  org_id: number;
  user_id: number;
  intro: string | null;
  status: "pending" | "approved" | "rejected";
  created_at: string;
  reviewed_at: string | null;
  org_name?: string;
  org_logo?: string;
  org_color?: string;
}

export interface ApplicationAnswer {
  id: number;
  application_id: number;
  position: number;
  question: string;
  answer: string | null;
}

/* A student's applications, newest first. limit=0 means all. */
export async function getApplications(
  userId: number,
  limit: number,
): Promise<Application[]> {
  let sql = `
    SELECT a.*, o.name AS org_name, o.logo_img AS org_logo, o.color AS org_color
    FROM applications a
    JOIN organizations o ON o.id = a.org_id
    WHERE a.user_id = ?
    ORDER BY a.created_at DESC, a.id DESC`;
  const params: any[] = [userId];
  if (limit > 0) {
    sql += " LIMIT ?";
    params.push(limit);
  }
  const [rows] = await db.query(sql, params);
  return rows as Application[];
}

/* Pending application count for a student (sidebar badge). */
export async function countPending(userId: number): Promise<number> {
  const [rows] = await db.query(
    "SELECT COUNT(*) AS c FROM applications WHERE user_id = ? AND status = 'pending'",
    [userId],
  );
  return Number((rows as any[])[0].c);
}

/* Pending applications for an org (adviser pipeline), with answers inline. */
export async function getPendingApplications(orgId: number): Promise<(Application & { answers: ApplicationAnswer[] })[]> {
  const [appRows] = await db.query(
    `SELECT a.*, p.full_name AS applicant_name, p.email AS applicant_email
     FROM applications a
     JOIN users p ON p.id = a.user_id
     WHERE a.org_id = ? AND a.status = 'pending'
     ORDER BY a.created_at DESC`,
    [orgId],
  );
  const apps = appRows as (Application & { applicant_name: string; applicant_email: string; answers: ApplicationAnswer[] })[];
  for (const app of apps) {
    const [ansRows] = await db.query(
      "SELECT * FROM application_answers WHERE application_id = ? ORDER BY position",
      [app.id],
    );
    app.answers = ansRows as ApplicationAnswer[];
  }
  return apps;
}

/* All applications for an org (adviser sees all statuses). */
export async function getAllApplications(orgId: number): Promise<Application[]> {
  const [rows] = await db.query(
    `SELECT a.*, p.full_name AS applicant_name
     FROM applications a
     JOIN users p ON p.id = a.user_id
     WHERE a.org_id = ?
     ORDER BY a.created_at DESC`,
    [orgId],
  );
  return rows as Application[];
}

/* Create an application + its answers. */
export async function createApplication(data: {
  orgId: number;
  userId: number;
  intro: string | null;
  answers: { position: number; question: string; answer: string }[];
}): Promise<number> {
  const [result] = await db.query(
    "INSERT INTO applications (org_id, user_id, intro, status) VALUES (?, ?, ?, 'pending')",
    [data.orgId, data.userId, data.intro],
  );
  const appId = Number((result as any).insertId);
  for (const ans of data.answers) {
    await db.query(
      "INSERT INTO application_answers (application_id, position, question, answer) VALUES (?, ?, ?, ?)",
      [appId, ans.position, ans.question, ans.answer],
    );
  }
  return appId;
}

/* Review an application: approve/reject. */
export async function reviewApplication(appId: number, status: "approved" | "rejected"): Promise<void> {
  await db.query(
    "UPDATE applications SET status = ?, reviewed_at = CURRENT_TIMESTAMP WHERE id = ?",
    [status, appId],
  );
}

/* Questions an org asks applicants (<= 5). */
export interface OrgQuestion {
  id: number;
  org_id: number;
  position: number;
  question: string;
}
export async function getOrgQuestions(orgId: number): Promise<OrgQuestion[]> {
  const [rows] = await db.query(
    "SELECT * FROM org_questions WHERE org_id = ? ORDER BY position",
    [orgId],
  );
  return rows as OrgQuestion[];
}

export async function saveOrgQuestions(orgId: number, questions: string[]): Promise<void> {
  await db.query("DELETE FROM org_questions WHERE org_id = ?", [orgId]);
  for (let i = 0; i < questions.length; i++) {
    const q = questions[i].trim();
    if (!q) continue;
    await db.query(
      "INSERT INTO org_questions (org_id, position, question) VALUES (?, ?, ?)",
      [orgId, i, q],
    );
  }
}
