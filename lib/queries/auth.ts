/* O.M.N.I — auth-related queries (mirror routes/auth.js).
 * Uses the existing `users` table from forloop/database.sql — the backend is untouched.
 */
import { db } from "../db";

export interface UserRow {
  id: number;
  full_name: string;
  email: string;
  password_hash: string;
  role: "student" | "adviser";
  student_id: string | null;
  program: string;
  year_level: number;
  contact: string | null;
  college: string | null;
  bio: string | null;
  hobbies: string | null;
  avatar: string | null;
  profile_complete: number;
  org_id: number | null;
  created_at: string;
}

/* Get a user row by id (re-fetch per request — port of loadUser). */
export async function getUser(id: number): Promise<UserRow | null> {
  const [rows] = await db.query("SELECT * FROM users WHERE id = ? LIMIT 1", [id]);
  const list = rows as UserRow[];
  return list.length ? list[0] : null;
}

/* Get a user row by email. */
export async function getUserByEmail(email: string): Promise<UserRow | null> {
  const [rows] = await db.query("SELECT * FROM users WHERE email = ? LIMIT 1", [email]);
  const list = rows as UserRow[];
  return list.length ? list[0] : null;
}

/* Insert a user row (registration). Returns the new id. */
export async function insertUser(data: {
  full_name: string;
  email: string;
  role: "student" | "adviser";
  org_id: number | null;
  password_hash: string;
}): Promise<number> {
  const [result] = await db.query(
    `INSERT INTO users
       (full_name, email, password_hash, role, org_id, profile_complete)
     VALUES (?, ?, ?, ?, ?, 0)`,
    [data.full_name, data.email, data.password_hash, data.role, data.org_id],
  );
  return Number((result as any).insertId);
}

/* Adviser registration: create a starter org and return its id. */
export async function createStarterOrg(name: string): Promise<number> {
  const color =
    [
      "yellow", "teal", "lime", "lilac", "salmon", "sky", "rose",
      "sand", "black", "red", "brown", "orange", "white",
    ][Math.floor(Math.random() * 13)];
  const [result] = await db.query(
    `INSERT INTO organizations
       (name, description, category, tags, color, logo_img, logo_style)
     VALUES (?, ?, 'Technology', 'Community', ?, ?, 'dark')`,
    [
      name,
      "Tell students what your community is about.",
      color,
      initials(name).slice(0, 2),
    ],
  );
  return Number((result as any).insertId);
}

function initials(name: string): string {
  return String(name || "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}
