/* Admin overview — KPIs. Mirrors admin/overview.ejs. */
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/guards";
import { getKpis, getOrgStats, getMonthlyGrowth } from "@/lib/queries/reports";
import { Icon } from "@/components/icons/Icon";

export default async function AdminOverview() {
  const user = await getSession();
  if (!user) redirect("/login");
  if (!(await requireRole("adviser"))) redirect("/student");

  const [kpis, stats, growth] = await Promise.all([
    getKpis(),
    getOrgStats(),
    getMonthlyGrowth(6),
  ]);

  return (
    <div className="min-h-svh bg-var(--bg) text-var(--ink) flex flex-col h-[calc(100vh)]">
      <aside className="w-[72px] shrink-0 bg-var(--navy) text-white flex flex-col flex-shrink-0">
        <div className="px-[24px] py-[24px] flex items-center gap-[10px]">
          <span className="text-[24px] font-bold tracking-[-0.03em]">O<span className="text-[#ffd04a]">M</span>.N.I</span>
        </div>
        <nav className="flex-1 px-[4px] py-[4px] space-y-[2px]">
          <NavItem icon="grid" label="Overview" href="/admin" active />
          <NavItem icon="users" label="Members" href="/admin/members" />
          <NavItem icon="calendar" label="Events" href="/admin/events" />
          <NavItem icon="file" label="Applications" href="/admin/applications" />
          <NavItem icon="chart" label="Reports" href="/admin/reports" />
        </nav>
      </aside>
      <div className="flex-1 overflow-y-auto p-[30px]">
        <h1 className="text-[38px] font-bold mb-[24px]">Overview</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-[20px] mb-[40px]">
          <StatTile label="Organizations" value={kpis.totalOrgs} icon="building" />
          <StatTile label="Members" value={kpis.totalMembers} icon="userplus" />
          <StatTile label="Events" value={kpis.totalEvents} icon="calendar" />
          <StatTile label="Pending applications" value={kpis.pendingApplications} icon="file" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-[24px]">
          <div className="card">
            <div className="p-[24px]">
              <h2 className="text-[24px] font-bold mb-[16px]">Organization stats</h2>
              <div className="space-y-[12px]">
                {stats.map((s) => (
                  <div key={s.org_id} className="flex items-center justify-between">
                    <div>
                      <div className="text-[14px] font-semibold">{s.org_name}</div>
                      <div className="text-[12px] text-var(--muted)">{s.member_count} members</div>
                    </div>
                    <div className="text-right">
                      <div className="text-[16px] font-bold text-var(--ink)">{s.event_count} events</div>
                      <div className="text-[12px] text-var(--muted)">{s.attendance_rate}% attendance</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="card">
            <div className="p-[24px]">
              <h2 className="text-[24px] font-bold mb-[16px]">Growth</h2>
              <GrowthChart data={growth} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function NavItem({
  icon,
  label,
  href,
  active = false,
}: {
  icon: string;
  label: string;
  href: string;
  active?: boolean;
}) {
  return (
    <a
      href={href}
      className={[
        "flex items-center gap-[12px] px-[14px] py-[12px] rounded-[14px] text-white/80",
        active ? "bg-var(--salmon) text-var(--navy) font-semibold" : "hover:bg-white/10 hover:text-white transition-colors",
      ].join(" ").trim()}
    >
      <Icon name={icon as any} size={18} />
      <span className="text-sm">{label}</span>
    </a>
  );
}

function StatTile({
  label,
  value,
  icon,
}: {
  label: string;
  value: number;
  icon: string;
}) {
  return (
    <div className="card p-[24px]">
      <div className="flex items-center gap-[12px]">
        <div className="w-[48px] h-[48px] rounded-full bg-var(--tan) text-var(--green) font-bold text-[18px] grid place-items-center">
          <Icon name={icon as any} size={18} />
        </div>
        <div>
          <div className="text-[32px] font-bold">{value}</div>
          <div className="text-[12px] text-var(--muted)">{label}</div>
        </div>
      </div>
    </div>
  );
}

function GrowthChart({ data }: { data: any[] }) {
  const max = Math.max(1, ...data.map((d) => d.members));
  return (
    <div className="space-y-[12px]">
      {data.map((d) => {
        const pct = (d.members / max) * 100;
        return (
          <div key={d.month} className="flex items-center gap-[10px]">
            <span className="w-[48px] text-[12px] text-var(--muted)">{d.month}</span>
            <div className="flex-1 h-[24px] bg-var(--line) rounded-full overflow-hidden">
              <div
                className="h-full bg-var(--green) rounded-full"
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="w-[32px] text-[12px] text-var(--ink) font-semibold">{d.members}</span>
          </div>
        );
      })}
    </div>
  );
}
