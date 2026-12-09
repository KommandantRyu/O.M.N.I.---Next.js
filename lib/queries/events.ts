/* O.M.N.I — event queries (mirror routes/portal events + admin events CRUD) */
import { db } from "../db";

export interface Event {
  id: number;
  org_id: number;
  title: string;
  event_date: string; // YYYY-MM-DD
  event_time: string | null;
  location: string;
  description: string | null;
  status: "draft" | "published";
  capacity: number | null;
  attendance_taken: boolean;
  reminder_sent: boolean;
  org_name?: string;
  org_color?: string;
  upcoming_count?: number;
}

/* The single upcoming-events predicate: published and today-or-later. */
const UPCOMING = "status = 'published' AND event_date >= CURRENT_DATE";

/* Upcoming events for the calendar/list. */
export async function getUpcomingEvents(limit?: number): Promise<Event[]> {
  let sql = `
    SELECT e.*, o.name AS org_name, o.color AS org_color
    FROM events e
    JOIN organizations o ON o.id = e.org_id
    WHERE ${UPCOMING}
    ORDER BY e.event_date ASC, e.event_time ASC, e.id ASC`;
  const params: any[] = [];
  if (limit) {
    sql += " LIMIT ?";
    params.push(limit);
  }
  const [rows] = await db.query(sql, params);
  return rows as Event[];
}

/* Single event by id (published only for non-admins). */
export async function getEvent(id: number, publishedOnly = false): Promise<Event | null> {
  let sql = `
    SELECT e.*, o.name AS org_name, o.color AS org_color
    FROM events e
    JOIN organizations o ON o.id = e.org_id
    WHERE e.id = ?`;
  const params: any[] = [id];
  if (publishedOnly) {
    sql += ` AND ${UPCOMING}`;
  }
  const [rows] = await db.query(sql, params);
  const list = rows as Event[];
  return list.length ? list[0] : null;
}

/* Events for an org (adviser sees drafts too). */
export async function getOrgEvents(orgId: number): Promise<Event[]> {
  const [rows] = await db.query(
    `SELECT e.*, o.name AS org_name, o.color AS org_color
     FROM events e
     JOIN organizations o ON o.id = e.org_id
     WHERE e.org_id = ?
     ORDER BY e.event_date DESC, e.id DESC`,
    [orgId],
  );
  return rows as Event[];
}

/* Create event. */
export async function createEvent(data: {
  orgId: number;
  title: string;
  eventDate: string;
  eventTime: string | null;
  location: string;
  description: string | null;
  status: "draft" | "published";
  capacity: number | null;
}): Promise<number> {
  const [result] = await db.query(
    `INSERT INTO events
       (org_id, title, event_date, event_time, location, description, status, capacity)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.orgId, data.title, data.eventDate, data.eventTime,
      data.location, data.description, data.status, data.capacity,
    ],
  );
  return Number((result as any).insertId);
}

/* Update event. */
export async function updateEvent(id: number, data: {
  title: string;
  eventDate: string;
  eventTime: string | null;
  location: string;
  description: string | null;
  status: "draft" | "published";
  capacity: number | null;
}): Promise<void> {
  await db.query(
    `UPDATE events
     SET title=?, event_date=?, event_time=?, location=?, description=?, status=?, capacity=?
     WHERE id=?`,
    [
      data.title, data.eventDate, data.eventTime, data.location,
      data.description, data.status, data.capacity, id,
    ],
  );
}

export async function deleteEvent(id: number): Promise<void> {
  await db.query("DELETE FROM events WHERE id = ?", [id]);
}

/* Event program segments (ordered). */
export interface EventProgramSegment {
  id: number;
  event_id: number;
  position: number;
  start_time: string | null;
  title: string;
  speaker: string | null;
}
export async function getEventProgram(eventId: number): Promise<EventProgramSegment[]> {
  const [rows] = await db.query(
    "SELECT * FROM event_program WHERE event_id = ? ORDER BY position ASC, id ASC",
    [eventId],
  );
  return rows as EventProgramSegment[];
}

export async function saveEventProgram(eventId: number, segments: { position: number; start_time: string | null; title: string; speaker: string | null }[]): Promise<void> {
  await db.query("DELETE FROM event_program WHERE event_id = ?", [eventId]);
  for (const seg of segments) {
    await db.query(
      "INSERT INTO event_program (event_id, position, start_time, title, speaker) VALUES (?, ?, ?, ?, ?)",
      [eventId, seg.position, seg.start_time, seg.title, seg.speaker],
    );
  }
}

export { UPCOMING };
