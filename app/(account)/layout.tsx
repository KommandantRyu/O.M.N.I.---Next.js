/* (account) route group layout — shared shell for onboarding/profile/settings. */
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { logout } from "@/actions/auth";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/icons/Icon";
import { Toast } from "@/components/ui/Toast";
import { getFlash } from "@/lib/flash";

export default async function AccountLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await getSession();
  if (!user) redirect("/login");

  const flash = await getFlash();

  return (
    <div className="min-h-svh bg-var(--bg) text-var(--ink) flex flex-col">
      <Toast flash={flash} />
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
            <a href="/profile" className="btn btn-outline small">Profile</a>
            <a href="/settings" className="btn btn-outline small">Settings</a>
            <form action={logout}>
              <button
                type="submit"
                className="round hover:bg-var(--green) hover:text-white transition-colors"
                aria-label="Sign out"
              >
                <Icon name="logout" size={18} />
              </button>
            </form>
          </div>
        </div>
      </nav>
      <main className="max-w-[1140px] mx-auto px-[16px] py-[30px]">{children}</main>
    </div>
  );
}
