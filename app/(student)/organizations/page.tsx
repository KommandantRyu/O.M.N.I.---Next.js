/* Student my-organizations page. Mirrors student/organizations.ejs. */
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { requireStudentInfo, lockNonMembers } from "@/lib/guards";
import { listMyMemberships, upcomingEventCount } from "@/lib/queries/orgs";
import { getAnnouncementsForMember } from "@/lib/queries/announcements";
import { Icon } from "@/components/icons/Icon";
import { fmtShort } from "@/lib/utils";

export default async function StudentOrganizations() {
  const user = await getSession();
  if (!user) redirect("/login");
  if (user.role !== "student") redirect("/admin");
  if (!(await requireStudentInfo())) redirect("/student-info");
  if (!(await lockNonMembers())) redirect("/nonmember");

  const uid = user.id;

  const [mine, announcements] = await Promise.all([
    listMyMemberships(uid),
    getAnnouncementsForMember(uid, 6),
  ]);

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
            <p className="eyebrow">Your communities</p>
            <h1 className="text-[38px] font-bold">My Organizations</h1>
          </div>
        </div>

        {mine.length === 0 && (
          <div className="empty-card">
            <h3 className="text-[24px] font-bold">Not a member yet</h3>
            <p className="text-var(--muted) text-[14px]">
              You haven&apos;t joined any organizations. Browse and apply to get started.
            </p>
            <a href="/student/discover" className="btn btn-default mt-[16px]">
              Browse organizations <Icon name="arrow" size={16} />
            </a>
          </div>
        )}

        <div className="space-y-[16px]">
          {mine.map((o) => (
            <div key={o.id} className="card flush">
              <div className="p-[24px]">
                <div className="flex items-start gap-[16px] mb-[12px]">
                  <div className={`badge c-${o.color} shrink-0`}>{o.color}</div>
                  <div className="flex-1">
                    <h3 className="text-[20px] font-bold">{o.name}</h3>
                    <p className="text-var(--muted) text-[13px] mb-[4px]">
                      {o.category} · {o.meeting_schedule}
                    </p>
                    <p className="text-[14px] mb-0">{o.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-[10px] text-[13px] text-var(--muted)">
                  <span>
                    <Icon name="userplus" size={14} className="mr-[4px]" />
                    {o.role_title || "Member"}
                  </span>
                  <span>Joined {fmtShort(o.joined_at)}</span>
                </div>
                <div className="mt-[12px]">
                  <a
                    href={`/student/organizations/${o.id}/directory`}
                    className="btn btn-outline small"
                  >
                    View directory <Icon name="arrow" size={16} />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>

        {announcements.length > 0 && (
          <section className="mt-[40px]">
            <div className="block-head mb-[16px]">
              <div>
                <p className="eyebrow">From your organizations</p>
                <h2 className="text-[28px] font-bold">Announcements</h2>
              </div>
              <a href="/student/announcements" className="more">
                See all <Icon name="arrow" size={18} />
              </a>
            </div>
            <div className="news-grid space-y-[10px]">
              {announcements.map((a) => (
                <article key={a.id} className={`news c-${a.org_color || "teal"}`}>
                  <p className="eyebrow" style={{ color: "inherit", opacity: 0.75 }}>
                    {a.org_name} · {fmtShort(a.created_at)}
                  </p>
                  <h3 className="text-[20px] font-bold mb-[2px]">{a.title}</h3>
                  {a.body && <p className="text-[14px] mb-0">{a.body}</p>}
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
