/* (admin) route group layout — admin shell with sidebar. */
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/guards";
import { PortalShell } from "@/components/layout/PortalShell";
import { getNotifications, countUnread } from "@/lib/queries/notifications";
import { getFlash } from "@/lib/flash";
import { Icon } from "@/components/icons/Icon";

const ADMIN_NAV = [
  { href: "/admin", label: "Overview", icon: "grid" },
  { href: "/admin/organization", label: "Organization", icon: "building" },
  { href: "/admin/members", label: "Members", icon: "userplus" },
  { href: "/admin/officers", label: "Officers", icon: "settings" },
  { href: "/admin/applications", label: "Applications", icon: "file" },
  { href: "/admin/events", label: "Events", icon: "calendar" },
  { href: "/admin/announcements", label: "Announcements", icon: "bell" },
  { href: "/admin/reports", label: "Reports", icon: "chart" },
];

export default async function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await getSession();
  if (!user) redirect("/login");
  if (!(await requireRole("adviser"))) redirect("/student");

  const [notifications, unread, flash] = await Promise.all([
    getNotifications(user.id, 8),
    countUnread(user.id),
    getFlash(),
  ]);

  const pathname = typeof window !== "undefined" ? window.location.pathname : "/admin";

  return (
    <PortalShell
      nav="admin"
      user={{ name: user.name, avatar: user.avatar, role: user.role, org_id: user.org_id }}
      unread={unread}
      badge={0}
      flash={flash}
      notifications={notifications}
      onMarkRead={() => {}}
      onLogout={() => {}}
    >
      <div className="flex h-[calc(100vh)]">
        <aside className="w-[72px] shrink-0 bg-var(--navy) text-white flex flex-col flex-shrink-0">
          <div className="px-[24px] py-[24px] flex items-center gap-[10px]">
            <span className="text-[24px] font-bold tracking-[-0.03em]">O<span className="text-[#ffd04a]">M</span>.N.I</span>
          </div>
          <nav className="flex-1 px-[4px] py-[4px] space-y-[2px]">
            {ADMIN_NAV.map((item) => {
              const active = pathname === item.href;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className={[
                    "flex items-center gap-[12px] px-[14px] py-[12px] rounded-[14px] text-white/80",
                    active
                      ? "bg-var(--salmon) text-var(--navy) font-semibold"
                      : "hover:bg-white/10 hover:text-white transition-colors",
                  ].join(" ").trim()}
                >
                  <Icon name={item.icon as any} size={18} />
                  <span className="text-sm">{item.label}</span>
                </a>
              );
            })}
          </nav>
        </aside>
        <div className="flex-1 overflow-y-auto p-[30px]">{children}</div>
      </div>
    </PortalShell>
  );
}
