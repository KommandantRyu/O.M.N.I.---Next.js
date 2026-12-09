/* O.M.N.I — bookmark queries */
import { db } from "../db";

/* Is an org bookmarked by a user? */
export async function isBookmarked(userId: number, orgId: number): Promise<boolean> {
  const [rows] = await db.query(
    "SELECT 1 FROM bookmarks WHERE user_id = ? AND org_id = ? LIMIT 1",
    [userId, orgId],
  );
  return (rows as any[]).length > 0;
}

/* Toggle bookmark. Returns the new saved state. */
export async function toggleBookmark(userId: number, orgId: number): Promise<boolean> {
  const removed = await db.query(
    "DELETE FROM bookmarks WHERE user_id = ? AND org_id = ?",
    [userId, orgId],
  );
  if ((removed as any).affectedRows > 0) {
    return false;
  }
  await db.query("INSERT IGNORE INTO bookmarks (user_id, org_id) VALUES (?, ?)", [userId, orgId]);
  return true;
}

/* Bookmarked org ids for a user. */
export async function getBookmarkedOrgIds(userId: number): Promise<number[]> {
  const [rows] = await db.query(
    "SELECT org_id FROM bookmarks WHERE user_id = ?",
    [userId],
  );
  return (rows as { org_id: number }[]).map((r) => r.org_id);
}
