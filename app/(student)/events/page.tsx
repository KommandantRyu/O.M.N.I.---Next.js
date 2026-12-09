/* Student events page. Mirrors student/events.ejs + shared/events-body.ejs. */
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { requireStudentInfo, lockNonMembers } from "@/lib/guards";
import { getUpcomingEvents } from "@/lib/queries/events";
import { Icon } from "@/components/icons/Icon";
import { fmtShort, fmtMon, fmtDay, fmtTime } from "@/lib/utils";
import { RsvpButton } from "@/components/ui/RsvpButton";

export default async function StudentEvents() {
  const user = await getSession();
  if (!user) redirect("/login");
  if (user.role !== "student") redirect("/admin");
  if (!(await requireStudentInfo())) redirect("/student-info");
  if (!(await lockNonMembers())) redirect("/nonmember");

  const events = await getUpcomingEvents();

  return (
    <div className="min-h-svh bg-var(--bg) text-var(--ink) flex flex-col">
      <nav className="sticky top-0 z-20 bg-var(--surface) border-b-1px border-var(--line)">
        <div className="max-w-[1140px] mx-auto px-[20px] py-[16px] flex items-center justify-between">
          <div className="flex items-center gap-[10px]">
            <a href="/" className="flex items-center gap-[10px]">
              <span className="text-[26px] font-bold tracking-[-0.04em]">O<span className="text-var(--yellow)">M</span>.N.I</span>
            </a>
          </div>
          <div className="flex items-center gap-[10px]">
            <a href="/" className="round hover:bg-var(--green) hover:text-white transition-colors" aria-label="Home">
              <Icon name="grid" size={18} />
            </a>
          </div>
        </div>
      </nav>

      <div className="max-w-[1140px] mx-auto px-[16px] py-[30px]">
        <div className="block-head mb-[24px]">
          <div>
            <p className="eyebrow">Upcoming events</p>
            <h1 className="text-[38px] font-bold">Events</h1>
          </div>
        </div>

        {events.length === 0 && (
          <div className="empty-card">
            <h3 className="text-[24px] font-bold">No upcoming events</h3>
            <p className="text-var(--muted) text-[14px]">
              Check back soon for new events from your organizations.
            </p>
          </div>
        )}

        <div className="space-y-[16px]">
          {events.map((e) => (
            <EventCard key={e.id} event={e} />
          ))}
        </div>
      </div>
    </div>
  );
}

function EventCard({ event }: { event: any }) {
  return (
    <article className="card flush">
      <div className="p-[24px]">
        <div className="flex items-start gap-[16px]">
          <span className="date-tile yellow">
            <small>{event.event_date ? event.event_date.slice(5, 7) : ""}</small>
            <b>{event.event_date ? event.event_date.slice(8, 10) : ""}</b>
          </span>
          <div className="flex-1">
            <h3 className="text-[20px] font-bold mb-[2px]">{event.title}</h3>
            <p className="text-var(--muted) text-[13px] mb-[4px]">
              {event.org_name}
            </p>
            <p className="text-[14px] mb-[10px]">{event.description}</p>
            <div className="flex items-center gap-[12px] text-[13px] text-var(--muted)">
              <span>
                <Icon name="calendar" size={14} className="mr-[4px]" />
                {event.event_date}
              </span>
              {event.event_time && (
                <span>
                  <Icon name="clock" size={14} className="mr-[4px]" />
                  {event.event_time}
                </span>
              )}
              <span>{event.location}</span>
              <RsvpButton eventId={event.id} />
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
