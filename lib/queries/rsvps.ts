/* O.M.N.I — RSVP + waitlist state machine (mirror routes/rsvp.js, §8.1) */
import { db } from "../db";
import type { PoolConnection } from "mysql2/promise";

export interface Rsvp {
  event_id: number;
  user_id: number;
  status: "going" | "waitlist";
  attended: boolean;
  seq?: number;
}

/* Current RSVP for a user on an event. */
export async function getRsvp(eventId: number, userId: number): Promise<Rsvp | null> {
  const [rows] = await db.query(
    "SELECT * FROM rsvps WHERE event_id = ? AND user_id = ?",
    [eventId, userId],
  );
  const list = rows as Rsvp[];
  return list.length ? list[0] : null;
}

/* Count of 'going' RSVPs for an event. */
export async function countGoing(eventId: number): Promise<number> {
  const [rows] = await db.query(
    "SELECT COUNT(*) AS c FROM rsvps WHERE event_id = ? AND status = 'going'",
    [eventId],
  );
  return Number(((rows as unknown) as any[])[0].c);}

/* Toggle RSVP inside a transaction. Returns the new status ("going" | "waitlist" | null). */
export async function toggleRsvp(eventId: number, userId: number): Promise<"going" | "waitlist" | null> {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const event: any = ((await conn.query(
      "SELECT id, capacity, status, event_date FROM events WHERE id = ? FOR UPDATE",
      [eventId],
    )) as unknown as any[])[0][0];
    if (!event || event.status !== "published") {
      await conn.rollback();
      return null;
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const eventDate = new Date(event.event_date);
    eventDate.setHours(0, 0, 0, 0);
    if (eventDate < today) {
      await conn.rollback();
      return null;
    }

    const existing = ((await conn.query(
      "SELECT * FROM rsvps WHERE event_id = ? AND user_id = ?",
      [eventId, userId],
    )) as unknown as any[])[0][0] as Rsvp | undefined;

    const goingCount = await countGoing(eventId);
    const capacity = event.capacity;

    if (existing) {
      if (existing.status === "going") {
        await conn.query("DELETE FROM rsvps WHERE event_id = ? AND user_id = ?", [eventId, userId]);
        await promoteWaitlist(conn, eventId);
        await conn.commit();
        return null;
      }
      await conn.query("DELETE FROM rsvps WHERE event_id = ? AND user_id = ?", [eventId, userId]);
      await conn.commit();
      return null;
    }

    if (capacity == null || goingCount < capacity) {
      await conn.query(
        "INSERT INTO rsvps (event_id, user_id, status) VALUES (?, ?, 'going')",
        [eventId, userId],
      );
      await conn.commit();
      return "going";
    }

    const [seqResult] = await conn.query(
      "SELECT COALESCE(MAX(seq), 0) + 1 AS next_seq FROM rsvps WHERE event_id = ?",
      [eventId],
    );
    const nextSeq = Number((seqResult as any[])[0].next_seq);
    await conn.query(
      "INSERT INTO rsvps (event_id, user_id, status, seq) VALUES (?, ?, 'waitlist', ?)",
      [eventId, userId, nextSeq],
    );
    await conn.commit();
    return "waitlist";
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}

async function promoteWaitlist(conn: PoolConnection, eventId: number): Promise<void> {
  while (true) {
    const event: any = ((await conn.query(
      "SELECT capacity FROM events WHERE id = ? FOR UPDATE",
      [eventId],
    )) as unknown as any[])[0][0];
    if (!event) return;
    const goingCount = await countGoing(eventId);
    if (event.capacity != null && goingCount >= event.capacity) return;
    const [waiting] = await conn.query(
      "SELECT * FROM rsvps WHERE event_id = ? AND status = 'waitlist' ORDER BY seq ASC, id ASC LIMIT 1",
      [eventId],
    );
    const row = (waiting as any[])[0];
    if (!row) return;
    await conn.query(
      "UPDATE rsvps SET status = 'going' WHERE event_id = ? AND user_id = ?",
      [eventId, row.user_id],
    );
  }
}

/* All RSVPs for an event (attendance sheet), joined with profile. */
export interface RsvpPerson {
  user_id: number;
  full_name: string;
  avatar: string | null;
  role_title: string | null;
  status: "going" | "waitlist";
  attended: boolean;
  seq: number;
}
export async function getEventRsvps(eventId: number): Promise<RsvpPerson[]> {
  const [rows] = await db.query(
    `SELECT r.user_id, p.full_name, p.avatar, r.status, r.attended, r.seq
     FROM rsvps r
     JOIN users p ON p.id = r.user_id
     WHERE r.event_id = ?
     ORDER BY
       CASE WHEN r.status = 'going' THEN 0 ELSE 1 END,
       r.seq ASC, r.id ASC`,
    [eventId],
  );
  return rows as RsvpPerson[];
}

/* Save attendance (adviser check-in). */
export async function saveAttendance(eventId: number, records: { userId: number; attended: boolean }[]): Promise<void> {
  for (const rec of records) {
    await db.query(
      "UPDATE rsvps SET attended = ? WHERE event_id = ? AND user_id = ?",
      [rec.attended ? 1 : 0, eventId, rec.userId],
    );
  }
  await db.query("UPDATE events SET attendance_taken = 1 WHERE id = ?", [eventId]);
}
