/* Student applications history. Mirrors student/applications.ejs. */
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { requireStudentInfo, lockNonMembers } from "@/lib/guards";
import { getApplications } from "@/lib/queries/applications";
import { listMyMemberships } from "@/lib/queries/orgs";
import { Icon } from "@/components/icons/Icon";
import { Badge } from "@/components/ui/Badge";
import { fmtShort } from "@/lib/utils";

export default async function StudentApplications() {
  const user = await getSession();
  if (!user) redirect("/login");
  if (user.role !== "student") redirect("/admin");
  if (!(await requireStudentInfo())) redirect("/student-info");
  if (!(await lockNonMembers())) redirect("/nonmember");

  const uid = user.id;

  const [apps, mine] = await Promise.all([
    getApplications(uid, 0),
    listMyMemberships(uid),
  ]);

  const byId = Object.fromEntries(mine.map((o: any) => [o.id, o]));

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
            <p className="eyebrow">Your applications</p>
            <h1 className="text-[38px] font-bold">Applications</h1>
          </div>
        </div>

        {apps.length === 0 && (
          <div className="empty-card">
            <h3 className="text-[24px] font-bold">No applications yet</h3>
            <p className="text-var(--muted) text-[14px]">
              You haven&apos;t applied to any organization. Browse organizations to get started.
            </p>
            <a href="/student/discover" className="btn btn-default mt-[16px]">
              Browse organizations <Icon name="arrow" size={16} />
            </a>
          </div>
        )}

        <div className="space-y-[16px]">
          {apps.map((a) => {
            const org = byId[a.org_id];
            return (
              <div key={a.id} className="card flush">
                <div className="flex items-start gap-[16px] p-[24px]">
                  <div className={`mini c-${a.org_color || "teal"} flex-shrink-0`}>
                    {a.org_logo && a.org_logo.charAt(0) === "/" ? (
                      <img src={a.org_logo} alt="" />
                    ) : (
                      a.org_logo || org?.name.charAt(0) || "?"
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-[10px] mb-[4px]">
                      <h3 className="text-[20px] font-bold">{a.org_name}</h3>
                      <Badge variant={a.status as any}>
                        {a.status === "pending" ? "In review" : a.status === "approved" ? "Accepted" : "Declined"}
                      </Badge>
                    </div>
                    <p className="text-var(--muted) text-[13px] mb-[10px]">
                      Submitted {fmtShort(a.created_at)}
                    </p>
                    {a.intro && (
                      <p className="text-[14px] mb-[12px]">{a.intro}</p>
                    )}
                    <a
                      href="/student/applications"
                      className="btn btn-outline small"
                    >
                      View details <Icon name="arrow" size={16} />
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
