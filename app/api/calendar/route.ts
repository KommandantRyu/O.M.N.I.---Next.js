/* GET /api/calendar — ICS feed for a user's upcoming events.
   Portal determined from session. Mirrors routes/calendar.js. */
import { getSession } from "@/lib/session";
import { getUpcomingEvents } from "@/lib/queries/events";
import { buildCalendar } from "@/lib/generators/ics";
import { NextResponse } from "next/server";

export async function GET() {
  const user = await getSession();
  if (!user) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const events = await getUpcomingEvents(50);

    const icsEvents = events.map((e) => ({
    id: e.id,
    title: e.title,
    description: e.description,
    event_date: e.event_date,
    event_time: e.event_time,
    location: e.location,
  }));

  const ics = buildCalendar(icsEvents);

  return new NextResponse(ics, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="omni-events.ics"',
    },
  });
}
