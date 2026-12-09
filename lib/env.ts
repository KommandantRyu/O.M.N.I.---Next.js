/* O.M.N.I — environment variables (no Supabase; we use MySQL directly). */

export const COOKIE_NAME = "omni_session";
export const SESSION_SECRET =
  process.env.SESSION_SECRET || "omni-dev-secret-change-me";

export function isDev(): boolean {
  return process.env.NODE_ENV !== "production";
}
