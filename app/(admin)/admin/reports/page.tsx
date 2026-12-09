"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/icons/Icon";
import { Button } from "@/components/ui/Button";

interface KPIs {
  totalOrgs: number;
  totalMembers: number;
  totalEvents: number;
  pendingApplications: number;
}

interface OrgStat {
  org_id: number;
  org_name: string;
  org_color: string;
  member_count: number;
  event_count: number;
  attendance_rate: number;
}

interface MonthlyGrowth {
  month: string;
  members: number;
}

export default function AdminReports() {
  const [kpis, setKpis] = useState<KPIs | null>(null);
  const [stats, setStats] = useState<OrgStat[]>([]);
  const [growth, setGrowth] = useState<MonthlyGrowth[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReports();
  }, []);

  async function loadReports() {
    const res = await fetch("/api/admin/reports");
    if (!res.ok) return;
    const data = await res.json();
    setKpis(data.kpis);
    setStats(data.stats);
    setGrowth(data.growth);
    setLoading(false);
  }

  if (loading) return <div className="flex items-center justify-center h-[400px]"><div className="round animate-spin" /></div>;

  return (
    <div className="space-y-[24px]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[38px] font-bold">Reports</h1>
          <p className="text-var(--muted) text-[14px]">Organization statistics and growth.</p>
        </div>
        <Button variant="outline">
          <Icon name="file" size={18} /> Export CSV
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-[20px] mb-[40px]">
        <StatTile label="Organizations" value={kpis?.totalOrgs || 0} icon="building" />
        <StatTile label="Members" value={kpis?.totalMembers || 0} icon="userplus" />
        <StatTile label="Events" value={kpis?.totalEvents || 0} icon="calendar" />
        <StatTile label="Pending applications" value={kpis?.pendingApplications || 0} icon="file" />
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
            <div className="space-y-[12px]">
              {growth.map((d) => {
                const max = Math.max(1, ...growth.map((g) => g.members));
                const pct = (d.members / max) * 100;
                return (
                  <div key={d.month} className="flex items-center gap-[10px]">
                    <span className="w-[48px] text-[12px] text-var(--muted)">{d.month}</span>
                    <div className="flex-1 h-[24px] bg-var(--line) rounded-full overflow-hidden">
                      <div className="h-full bg-var(--green) rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="w-[32px] text-[12px] text-var(--ink) font-semibold">{d.members}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatTile({ label, value, icon }: { label: string; value: number; icon: string }) {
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
