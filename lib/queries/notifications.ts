/* O.M.N.I — notification queries */
import { db } from "../db";

export interface Notification {
  id: number;
  user_id: number;
  message: string;
  is_read: boolean;
  created_at: string;
}

/* Last 8 notifications for a user, newest first. */
export async function getNotifications(userId: number, limit = 8): Promise<Notification[]> {
  const [rows] = await db.query(
    "SELECT * FROM notifications WHERE user_id = ? ORDER BY id DESC LIMIT ?",
    [userId, limit],
  );
  return rows as Notification[];
}

/* Unread count. */
export async function countUnread(userId: number): Promise<number> {
  const [rows] = await db.query(
    "SELECT COUNT(*) AS c FROM notifications WHERE user_id = ? AND is_read = 0",
    [userId],
  );
  return Number((rows as any[])[0].c);
}

/* Insert a notification. */
export async function createNotification(userId: number, message: string): Promise<void> {
  await db.query(
    "INSERT INTO notifications (user_id, message, is_read) VALUES (?, ?, 0)",
    [userId, message],
  );
}

/* Mark all notifications for a user as read. */
export async function markAllRead(userId: number): Promise<void> {
  await db.query(
    "UPDATE notifications SET is_read = 1 WHERE user_id = ? AND is_read = 0",
    [userId],
  );
}

/* Get members of an org (for fan-out notifications). */
export async function getOrgMemberIds(orgId: number): Promise<number[]> {
  const [rows] = await db.query(
    "SELECT user_id FROM memberships WHERE org_id = ?",
    [orgId],
  );
  return (rows as { user_id: number }[]).map((r) => r.user_id);
}

/* Get all user ids (for admin-wide notifications if needed). */
export async function getAllUserIds(): Promise<number[]> {
  const [rows] = await db.query("SELECT id FROM users");
  return (rows as { id: number }[]).map((r) => r.id);
}
