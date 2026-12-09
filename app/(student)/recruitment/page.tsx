/* Student recruitment page. Mirrors student/recruitment.ejs + shared/recruitment-body.ejs. */
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { requireStudentInfo, lockNonMembers } from "@/lib/guards";
import { getRecruitmentAnnouncements } from "@/lib/queries/announcements";
import { Icon } from "@/components/icons/Icon";

export default async function StudentRecruitment() {
  const user = await getSession();
  if (!user) redirect("/login");
  if (user.role !== "student") redirect("/admin");
  if (!(await requireStudentInfo())) redirect("/student-info");
  if (!(await lockNonMembers())) redirect("/nonmember");

  const announcements = await getRecruitmentAnnouncements();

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
            <p className="eyebrow">Open to new members</p>
            <h1 className="text-[38px] font-bold">Recruitment</h1>
          </div>
        </div>

        {announcements.length === 0 && (
          <div className="empty-card">
            <h3 className="text-[24px] font-bold">No active recruitment</h3>
            <p className="text-var(--muted) text-[14px]">
              No organizations are currently recruiting. Check back later.
            </p>
          </div>
        )}

        <div className="space-y-[16px]">
          {announcements.map((a) => (
            <article key={a.id} className={`card flush news c-${a.org_color || "teal"}`}>
              <div className="p-[24px]">
                <div className="flex items-start gap-[16px]">
                  <div className={`badge c-${a.org_color || "teal"} shrink-0`}>{a.org_color || "teal"}</div>
                  <div className="flex-1">
                    <p className="eyebrow" style={{ color: "inherit", opacity: 0.75 }}>
                      {a.org_name} · {a.closes_on ? "Closes " + a.closes_on : "Open"}
                    </p>
                    <h3 className="text-[20px] font-bold mb-[2px]">{a.title}</h3>
                    <p className="text-[14px] mb-[10px]">{a.body}</p>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
