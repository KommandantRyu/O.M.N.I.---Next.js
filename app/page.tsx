/* Public landing: signed-in users are redirected to their portal in middleware.
 * Unsigned visitors see the landing page with login/register links.
 */
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";

export default async function LandingPage() {
  const user = await getSession();
  if (user) {
    // Let middleware handle the redirect, but provide a fallback
    return null;
  }
  return (
    <div className="min-h-svh bg-var(--bg) text-var(--ink) flex flex-col">
      <nav className="sticky top-0 z-20 bg-var(--surface) border-b-1px border-var(--line)">
        <div className="max-w-[1140px] mx-auto px-[20px] py-[16px] flex items-center justify-between">
          <div className="flex items-center gap-[10px]">
            <span className="text-[26px] font-bold tracking-[-0.04em]">O<span className="text-var(--yellow)">M</span>.N.I</span>
          </div>
          <div className="flex items-center gap-[10px]">
            <a href="/login" className="btn btn-default">Sign in</a>
            <a href="/register" className="btn btn-outline">Register</a>
          </div>
        </div>
      </nav>
      <main className="flex-1 max-w-[1140px] mx-auto px-[16px] py-[40px] text-center">
        <h1 className="font-['Bricolage_Grotesque'] text-[48px] font-bold mb-[16px] tracking-tight">
          Campus organizations,<br />
          one portal.
        </h1>
        <p className="text-var(--muted) text-[16px] mb-[32px] max-w-[2xl] mx-auto leading-[1.6]">
          Discover student organizations, RSVP to events, track applications, and
          stay connected to your campus community.
        </p>
        <div className="flex flex-col sm:flex-row gap-[12px] justify-center items-center">
          <a href="/login" className="btn btn-default btn-block sm:btn-auto">
            Sign in
          </a>
          <a href="/register" className="btn btn-outline btn-block sm:btn-auto">
            Register
          </a>
        </div>
      </main>
    </div>
  );
}
