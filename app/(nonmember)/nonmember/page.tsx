/* Non-member home — limited home. Mirrors nonmember/home.ejs. */
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { requireStudentInfo } from "@/lib/guards";
import { listOrganizations } from "@/lib/queries/orgs";
import { Icon } from "@/components/icons/Icon";

export default async function NonmemberHome() {
  const user = await getSession();
  if (!user) redirect("/login");
  if (user.role !== "student") redirect("/admin");
  if (!(await requireStudentInfo())) redirect("/student-info");

  const orgs = await listOrganizations();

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
            <p className="eyebrow">Join a community</p>
            <h1 className="text-[38px] font-bold">Explore organizations</h1>
          </div>
        </div>

        <p className="text-var(--muted) text-[14px] mb-[24px]">
          You haven&apos;t joined any organization yet. Browse organizations below and
          apply to become a member.
        </p>

        <div className="org-grid">
          {orgs.length === 0 && (
            <p className="empty pad">No organizations available.</p>
          )}
          {orgs.map((o) => (
            <OrgCard key={o.id} org={o} />
          ))}
        </div>
      </div>
    </div>
  );
}

function OrgCard({ org }: { org: any }) {
  const initials = org.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w: string) => w[0])
    .join("")
    .toUpperCase();

  return (
    <article className="org-card">
      <div className="org-top">
        <span className={`badge c-${org.color}`}>{org.color}</span>
      </div>
      <div className="org-body">
        <h3 className="text-[20px] font-bold">{org.name}</h3>
        <p className="text-var(--muted) text-[13px]">{org.category}</p>
        <p className="text-[14px] mb-0">{org.description}</p>
      </div>
      <div className="org-bottom">
        <span className="muted text-[12px]">{org.meeting_schedule}</span>
        <a href="#" className="btn btn-outline small">
          Visit
        </a>
      </div>
    </article>
  );
}
