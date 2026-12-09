/* O.M.N.I — Next.js middleware.
 * Refreshes the session cookie and enforces coarse portal gates:
 *   /student*   -> student with >= 1 org (else /nonmember or /student-info)
 *   /nonmember* -> student with 0 orgs (else /student or /admin)
 *   /admin*     -> adviser (else /student or /nonmember)
 *   /login, /register -> redirect home if already signed in
 *   anything else (anon) -> /login for portal paths
 *
 * Fine-grained checks (profile_complete, membership, org ownership) live in
 * lib/guards.ts and are re-run in each page component.
 */
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getSession } from "./lib/session";
import { homeFor } from "./lib/guards";

export const runtime = "nodejs";

const STUDENT_PREFIX = "/student";
const NONMEMBER_PREFIX = "/nonmember";
const ADMIN_PREFIX = "/admin";
const AUTH_PATHS = ["/login", "/register"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const user = await getSession();

  const isStudent = pathname.startsWith(STUDENT_PREFIX);
  const isNonmember = pathname.startsWith(NONMEMBER_PREFIX);
  const isAdmin = pathname.startsWith(ADMIN_PREFIX);
  const isAuth = AUTH_PATHS.includes(pathname);
  const isPublic = pathname === "/" || pathname === "/student-info";

  /* Signed-in users trying to hit login/register -> their portal. */
  if (user && isAuth) {
    const url = await homeFor(user);
    return NextResponse.redirect(new URL(url, request.url));
  }

  /* Anonymous hitting a portal -> login. */
  if (!user && (isStudent || isNonmember || isAdmin)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  /* Portal gates (coarse; fine-grained checks happen in pages). */
  if (user) {
    if (isAdmin && user.role !== "adviser") {
      const target = user.role === "student" ? "/student" : "/nonmember";
      return NextResponse.redirect(new URL(target, request.url));
    }
    if (isStudent && user.role !== "student") {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
    if (isNonmember && user.role !== "student") {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
    if (isStudent && user.role === "student") {
      if ((await __countOrgs(user.id)) === 0) {
        return NextResponse.redirect(new URL("/nonmember", request.url));
      }
    }
    if (isNonmember && user.role === "student") {
      if ((await __countOrgs(user.id)) > 0) {
        return NextResponse.redirect(new URL("/student", request.url));
      }
    }
  }

  return NextResponse.next();
}

/* Inline org count (avoids circular import at module load). */
async function __countOrgs(uid: number): Promise<number> {
  const { countOrgs } = await import("./lib/guards");
  return countOrgs(uid);
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|public).*)"],
};
