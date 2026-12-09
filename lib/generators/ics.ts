/* O.M.N.I — ICS calendar generator, port of routes/calendar.js.
 * 75-char line folding, 1-hour default duration, one VEVENT per event.
 */
export interface IcsEvent {
  id: number;
  title: string;
  description: string | null;
  event_date: string; // YYYY-MM-DD
  event_time: string | null; // HH:MM:SS or null
  location: string;
}

function icsEscape(text: string): string {
  return String(text)
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n");
}

/* Fold a line to 75 octets per RFC 5545. */
function fold(line: string): string {
  if (line.length <= 75) return line;
  const out: string[] = [];
  let remaining = line;
  while (remaining.length > 0) {
    const chunk = remaining.slice(0, 75);
    remaining = remaining.slice(75);
    out.push(remaining.length > 0 ? " " + chunk : chunk);
  }
  return out.join("\r\n");
}

function dt(value: string, time?: string | null): string {
  if (!time) {
    // All-day event
    return value.replace(/-/g, "");
  }
  const [datePart] = value.split("T");
  const [h, m] = time.split(":");
  return `${datePart.replace(/-/g, "")}T${pad(h)}${pad(m)}00`;
}
function pad(n: number | string): string {
  return String(n).padStart(2, "0");
}

/* Add 1 hour to a "YYYYMMDDTHHMMSS" string. */
function addOneHour(dtstr: string): string {
  const d = new Date(
    `${dtstr.slice(0,4)}-${dtstr.slice(4,6)}-${dtstr.slice(6,8)}T${dtstr.slice(9,11)}:${dtstr.slice(11,13)}:${dtstr.slice(13,15)}`,
  );
  d.setHours(d.getHours() + 1);
  const y = d.getFullYear();
  const mo = pad(d.getMonth() + 1);
  const day = pad(d.getDate());
  const hh = pad(d.getHours());
  const mm = pad(d.getMinutes());
  const ss = pad(d.getSeconds());
  return `${y}${mo}${day}T${hh}${mm}${ss}`;
}

export function buildCalendar(events: IcsEvent[]): string {
  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//O.M.N.I//Campus Portal//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:O.M.N.I Events",
  ];

  for (const e of events) {
    const start = dt(e.event_date, e.event_time);
    const end = e.event_time ? addOneHour(start) : start;
    const uid = `event-${e.id}@omni.campus`;
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");

    lines.push("BEGIN:VEVENT");
    lines.push(`UID:${fold(uid)}`);
    lines.push(`DTSTAMP:${fold(stamp)}`);
    lines.push(`DTSTART:${fold(start)}`);
    lines.push(`DTEND:${fold(end)}`);
    lines.push(`SUMMARY:${fold(icsEscape(e.title))}`);
    if (e.location) lines.push(`LOCATION:${fold(icsEscape(e.location))}`);
    if (e.description) lines.push(`DESCRIPTION:${fold(icsEscape(e.description))}`);
    lines.push("END:VEVENT");
  }

  lines.push("END:VCALENDAR");
  return lines.join("\r\n") + "\r\n";
}
