/* Student home dashboard. Mirrors student/home.ejs. */
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { requireStudentInfo, lockNonMembers } from "@/lib/guards";
import {
  listMyMemberships,
  upcomingEventCount,
} from "@/lib/queries/orgs";
import { getApplications } from "@/lib/queries/applications";
import { getAnnouncementsForMember } from "@/lib/queries/announcements";
import { getUpcomingEvents } from "@/lib/queries/events";
import { Icon } from "@/components/icons/Icon";
import { Badge } from "@/components/ui/Badge";

interface OrgStat {
  active: number;
  joined: number;
  upcoming: number;
}

export default async function StudentHome() {
  const user = await getSession();
  if (!user) redirect("/login");
  if (user.role !== "student") redirect("/admin");
  if (!(await requireStudentInfo())) redirect("/student-info");
  if (!(await lockNonMembers())) redirect("/nonmember");

  const uid = user.id;

  const [mine, upcoming, apps, announcements, joined] = await Promise.all([
    listMyMemberships(uid),
    getUpcomingEvents(3),
    getApplications(uid, 2),
    getAnnouncementsForMember(uid, 3),
    dbCountMemberships(uid),
  ]);

  const pending = await countPending(uid);

  const cats = [...new Set(mine.map((o) => o.category))];
  const events = upcoming;

  const stats: OrgStat = {
    active: pending,
    joined,
    upcoming: events.length,
  };

  return (
    <div className="min-h-svh bg-var(--bg) text-var(--ink)">
      <section className="hero">
        <i className="h-sun" />
        <i className="h-arc" />
        <i className="h-line l1" />
        <i className="h-line l2" />
        <span className="spark s1">✦</span>
        <span className="spark s2">✦</span>
        <p className="eyebrow">Welcome to O.M.N.I</p>
        <h1 className="text-[38px] font-bold leading-[1.05] mb-[10px]">
          Your campus.<br />
          Your community.
        </h1>
        <p className="text-var(--muted) mb-0">
          Discover the organizations, people, and experiences that make campus feel like home.
        </p>
      </section>

      <section className="stats">
        <a href="/student/applications" className="stat">
          <span className="s-ic c-yellow"><Icon name="file" size={22} /></span>
          <div>
            <strong>{stats.active}</strong>
            <small>Active application{stats.active === 1 ? "" : "s"}</small>
          </div>
          <em>View <Icon name="arrow" size={16} /></em>
        </a>
        <a href="/student/organizations" className="stat">
          <span className="s-ic c-lime"><Icon name="check" size={22} /></span>
          <div>
            <strong>{stats.joined}</strong>
            <small>
              Organization{stats.joined === 1 ? "" : "s"} joined
            </small>
          </div>
          <em>View <Icon name="arrow" size={16} /></em>
        </a>
        <a href="/student/events" className="stat">
          <span className="s-ic c-teal"><Icon name="calendar" size={22} /></span>
          <div>
            <strong>{stats.upcoming}</strong>
            <small>Upcoming events</small>
          </div>
          <em>View <Icon name="arrow" size={16} /></em>
        </a>
      </section>

      {mine.length > 0 && (
        <section className="section-block">
          <div className="block-head">
            <div>
              <p className="eyebrow">Find your community</p>
              <h2 className="text-[32px] font-bold">Organizations for you</h2>
            </div>
            <a href="/student/discover" className="more">
              Browse all <Icon name="arrow" size={18} />
            </a>
          </div>
          <div className="chips" data-filter>
            <button className="on" data-cat="all">
              All
            </button>
            {cats.map((c) => (
              <button key={c} data-cat={c}>
                {c}
              </button>
            ))}
          </div>
          <div className="org-grid">
            {mine.map((o) => (
              <OrgCard key={o.id} o={o} />
            ))}
          </div>
        </section>
      )}

      {announcements.length > 0 && (
        <section className="section-block">
          <div className="block-head">
            <div>
              <p className="eyebrow">From your organizations</p>
              <h2 className="text-[32px] font-bold">Announcements</h2>
            </div>
            <a href="/student/announcements" className="more">
              See all <Icon name="arrow" size={18} />
            </a>
          </div>
          <div className="news-grid">
            {announcements.map((a) => (
              <article key={a.id} className={`news c-${a.org_color || "teal"}`}>
                <p className="eyebrow">
                  {a.org_name || "Organization"} · {fmtShort(a.created_at)}
                </p>
                <h3 className="text-[20px] font-bold mb-[6px]">{a.title}</h3>
                {a.body && <p className="text-var(--muted) text-[14px]">{a.body}</p>}
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="two">
        <div className="card">
          <p className="eyebrow">Save the date</p>
          <div className="block-head tight">
            <h2 className="text-[28px] font-bold">Coming up</h2>
            <a href="/student/events" className="underline">
              View calendar
            </a>
          </div>
          {events.length === 0 && (
            <p className="empty">No events yet. Check back soon.</p>
          )}
          {events.map((e, i) => {
            const tiles = ["yellow", "teal", "lime"];
            const tile = tiles[i % 3];
            return (
              <a key={e.id} href="/student/events" className="ev-row">
                <span className={`date-tile ${tile}`}>
                  <small>{fmtMon(e.event_date)}</small>
                  <b>{fmtDay(e.event_date)}</b>
                </span>
                <div>
                  <strong>{e.title}</strong>
                  <small>
                    {e.org_name} <span className="sep" />{" "}
                    <Icon name="clock" size={14} /> {fmtTime(e.event_time)}
                  </small>
                </div>
                <span className="round">
                  <Icon name="arrow" size={18} />
                </span>
              </a>
            );
          })}
        </div>

        <div className="card tan">
          <p className="eyebrow">Your progress</p>
          <h2 className="text-[28px] font-bold">Applications</h2>
          {apps.length === 0 && (
            <p className="empty">
              You haven&apos;t applied anywhere yet. Pick an organization above to start.
            </p>
          )}
          {apps.map((a) => (
            <div key={a.id} className="prog">
              <div className="prog-top">
                <span className={`mini c-${a.org_color || "teal"}`}>
                  {a.org_logo && a.org_logo.charAt(0) === "/" ? (
                    <img src={a.org_logo} alt="" />
                  ) : (
                    a.org_logo || (a.org_name || "Organization").charAt(0)
                  )}
                </span>
                <div>
                  <strong>{a.org_name || "Organization"}</strong>
                  <small>Submitted {fmtShort(a.created_at)}</small>
                </div>
                <span className={`badge ${a.status}`}>
                  {a.status === "pending"
                    ? "In review"
                    : a.status === "approved"
                      ? "Accepted"
                      : "Declined"}
                </span>
              </div>
              <div className="bar">
                <i
                  style={{
                    width: a.status === "pending" ? 50 : 100,
                  }}
                />
              </div>
              <div className="bar-labels">
                <span>Sent</span>
                <span>Review</span>
                <span>Decision</span>
              </div>
            </div>
          ))}
          <a href="/student/applications" className="btn btn-outline block">
            Manage applications <Icon name="arrow" size={18} />
          </a>
        </div>
      </section>
    </div>
  );
}

import { db } from "@/lib/db";
import { countPending } from "@/lib/queries/applications";
import { fmtShort, fmtMon, fmtDay, fmtTime } from "@/lib/utils";

function OrgCard({ o }: { o: any }) {
  return (
    <article className="org-card">
      <div className="org-top">
        <span className={`badge c-${o.color}`}>{o.color}</span>
        <span className="count">{o.member_count || 0}</span>
      </div>
      <div className="org-body">
        <h3 className="text-[20px] font-bold">{o.name}</h3>
        <p className="text-var(--muted) text-[13px]">{o.category}</p>
        <p className="text-[14px] mb-0">{o.description}</p>
      </div>
      <div className="org-bottom">
        <span className="muted text-[12px]">{o.meeting_schedule}</span>
        <a href="#" className="btn btn-outline small">
          Visit
        </a>
      </div>
    </article>
  );
}

function dbCountMemberships(uid: number) {
  return db
    .query("SELECT COUNT(*) AS c FROM memberships WHERE user_id = ?", [uid])
    .then((r) => Number((r[0] as any[])[0].c));
}
