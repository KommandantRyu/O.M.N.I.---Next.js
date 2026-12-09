"use client";

import * as React from "react";
import { Icon } from "../icons/Icon";
import { Toast } from "../ui/Toast";

export interface PortalShellProps {
  nav: "student" | "nonmember" | "admin";
  user: {
    name: string;
    avatar: string | null;
    role: string;
    org_id: number | null;
  };
  unread: number;
  badge: number;
  notifications: Array<{ id: number; message: string; is_read: boolean }>;
  onMarkRead: () => void;
  onLogout: () => void;
  flash: { msg: string; type: "ok" | "err" } | null;
  children: React.ReactNode;
}

export function PortalShell({
  nav,
  user,
  unread,
  badge,
  notifications,
  onMarkRead,
  onLogout,
  flash,
  children,
}: PortalShellProps) {
  const [theme, setTheme] = React.useState<"light" | "dark">("light");

  React.useEffect(() => {
    const stored = localStorage.getItem("theme");
    const dark = stored === "dark" || (!stored && window.matchMedia("(prefers-color-scheme: dark)").matches);
    setTheme(dark ? "dark" : "light");
    if (dark) document.documentElement.setAttribute("data-theme", "dark");
    else document.documentElement.removeAttribute("data-theme");
  }, []);

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    localStorage.setItem("theme", next);
    if (next === "dark") document.documentElement.setAttribute("data-theme", "dark");
    else document.documentElement.removeAttribute("data-theme");
  };

  const isAdmin = nav === "admin";
  const isStudent = nav === "student";

  return (
    <div className="min-h-svh bg-var(--bg) text-var(--ink)">
      <Toast flash={flash} />
      {/* Top bar (student + nonmember) */}
      {!isAdmin && (
        <header className="sticky top-0 z-20 bg-var(--surface) border-b-1px border-var(--line)">
          <div className="flex items-center justify-between px-[20px] py-[16px]">
            <div className="flex items-center gap-[16px]">
              <div className="flex items-center gap-[10px]">
                <span className="text-[26px] font-bold tracking-[-0.04em]">O<span className="text-var(--yellow)">M</span>.N.I</span>
              </div>
              <nav className="hidden md:flex gap-[6px] text-sm font-semibold">
                <a href="#" className="px-4 py-2 rounded-lg hover:bg-var(--tan)">
                  Home
                </a>
                <a href="#" className="px-4 py-2 rounded-lg hover:bg-var(--tan)">
                  Discover
                </a>
                <a href="#" className="px-4 py-2 rounded-lg hover:bg-var(--tan)">
                  Events
                </a>
                {isStudent && (
                  <a href="#" className="px-4 py-2 rounded-lg hover:bg-var(--tan)">
                    Organizations
                  </a>
                )}
              </nav>
            </div>
            <div className="flex items-center gap-[10px]">
              <ThemeToggleCompact theme={theme} onToggle={toggleTheme} />
              <NotificationBellCompact unread={unread} onMarkRead={onMarkRead} />
              <AvatarMenuCompact name={user.name} avatar={user.avatar} onLogout={onLogout} />
            </div>
          </div>
        </header>
      )}

      {/* Admin sidebar */}
      {isAdmin && (
        <div className="flex h-[calc(100vh)]">
          <aside className="w-[72px] shrink-0 bg-var(--navy) text-white flex flex-col">
            <div className="px-[24px] py-[24px] flex items-center gap-[10px]">
              <span className="text-[24px] font-bold tracking-[-0.03em]">O<span className="text-[#ffd04a]">M</span>.N.I</span>
            </div>
            <nav className="flex-1 px-[4px] py-[4px] space-y-[2px]">
              <a href="#" className="flex items-center gap-[12px] px-[14px] py-[12px] rounded-[14px] bg-var(--salmon) text-var(--navy) font-semibold">
                <Icon name="grid" size={18} /> Overview
              </a>
              <a href="#" className="flex items-center gap-[12px] px-[14px] py-[12px] rounded-[14px] text-white/80 hover:bg-white/10 hover:text-white transition-colors font-medium">
                <Icon name="users" size={18} /> Members
              </a>
              <a href="#" className="flex items-center gap-[12px] px-[14px] py-[12px] rounded-[14px] text-white/80 hover:bg-white/10 hover:text-white transition-colors font-medium">
                <Icon name="calendar" size={18} /> Events
              </a>
              <a href="#" className="flex items-center gap-[12px] px-[14px] py-[12px] rounded-[14px] text-white/80 hover:bg-white/10 hover:text-white transition-colors font-medium">
                <Icon name="file" size={18} /> Applications
              </a>
              <a href="#" className="flex items-center gap-[12px] px-[14px] py-[12px] rounded-[14px] text-white/80 hover:bg-white/10 hover:text-white transition-colors font-medium">
                <Icon name="chart" size={18} /> Reports
              </a>
            </nav>
          </aside>
          <div className="flex-1 overflow-y-auto p-[30px]">{children}</div>
        </div>
      )}

      {!isAdmin && (
        <main className="max-w-[1140px] mx-auto px-[16px] py-[30px]">{children}</main>
      )}
    </div>
  );
}

function ThemeToggleCompact({ theme, onToggle }: { theme: string; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      className="w-[48px] h-[48px] rounded-full border-1px border-var(--line) bg-var(--surface) grid place-items-center text-var(--muted) hover:bg-var(--green) hover:text-white transition-colors"
      aria-label="Toggle theme"
    >
      {theme === "dark" ? "☀" : "🌙"}
    </button>
  );
}

function NotificationBellCompact({ unread, onMarkRead }: { unread: number; onMarkRead: () => void }) {
  return (
    <button
      onClick={onMarkRead}
      className="relative w-[48px] h-[48px] rounded-full border-1px border-var(--line) bg-var(--surface) grid place-items-center text-var(--muted) hover:bg-var(--green) hover:text-white transition-colors"
      aria-label="Notifications"
    >
      <Icon name="bell" size={18} />
      {unread > 0 && (
        <span className="absolute top-[11px] right-[12px] w-[8px] h-[8px] rounded-full bg-var(--coral) border-[2px] border-white">
        </span>
      )}
    </button>
  );
}

function AvatarMenuCompact({ name, avatar, onLogout }: { name: string; avatar: string | null; onLogout: () => void }) {
  const [open, setOpen] = React.useState(false);
  return (
    <div className="relative" onClick={() => setOpen(!open)}>
      <button
        className="w-[48px] h-[48px] rounded-full bg-var(--salmon) text-var(--green) font-bold text-[14px] grid place-items-center hover:bg-var(--green) hover:text-white transition-colors"
        aria-label="Account"
      >
        {avatar ? <img src={avatar} alt="" className="w-full h-full rounded-full object-cover" /> : name.slice(0, 2).toUpperCase()}
      </button>
      {open && (
        <div className="dd-menu absolute right-0 top-full mt-[10px] w-[220px] bg-var(--surface) border-1px border-var(--line) rounded-[16px] p-[8px] shadow-[0_18px_50px_rgba(0,0,0,0.22)] z-60">
          <div className="dd-title font-bold text-[13px] px-[12px] py-[10px]">{name}</div>
          <button
            onClick={() => { setOpen(false); onLogout(); }}
            className="w-full flex items-center gap-[10px] px-[12px] py-[10px] rounded-[10px] text-[14px] text-left hover:bg-var(--bg)"
          >
            <Icon name="logout" size={16} /> Sign out
          </button>
        </div>
      )}
    </div>
  );
}
