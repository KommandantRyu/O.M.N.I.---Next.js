/* O.M.N.I — signed cookie session, porting express-session user shape.
 * The cookie holds { id, name, role, org_id, avatar } (same as sessionUser()).
 * Signature is HMAC-SHA256; we re-fetch the profile row on every guard anyway,
 * so a stolen cookie alone is not enough to change portals.
 */
import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { COOKIE_NAME, SESSION_SECRET } from "./env";

export interface SessionUser {
  id: number;
  name: string;
  role: "student" | "adviser";
  org_id: number | null;
  avatar: string | null;
}

function sign(payload: string): string {
  return createHmac("sha256", SESSION_SECRET).update(payload).digest("hex");
}

export function encodeSession(user: SessionUser): string {
  const payload = Buffer.from(JSON.stringify(user)).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function decodeSession(value: string | undefined): SessionUser | null {
  if (!value) return null;
  const dot = value.lastIndexOf(".");
  if (dot === -1) return null;
  const payload = value.slice(0, dot);
  const sig = value.slice(dot + 1);
  const expected = sign(payload);
  if (!timingSafeEqual(Buffer.from(sig, "hex"), Buffer.from(expected, "hex"))) {
    return null;
  }
  try {
    const raw = Buffer.from(payload, "base64url").toString("utf8");
    const user = JSON.parse(raw) as SessionUser;
    if (
      typeof user.id === "number" &&
      typeof user.name === "string" &&
      (user.role === "student" || user.role === "adviser")
    ) {
      return user;
    }
  } catch {
    return null;
  }
  return null;
}

export async function getSession(): Promise<SessionUser | null> {
  const store = await cookies();
  return decodeSession(store.get(COOKIE_NAME)?.value);
}

export async function setSession(user: SessionUser): Promise<void> {
  const store = await cookies();
  store.set(COOKIE_NAME, encodeSession(user), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8, // 8 hours, matching Express
  });
}

export async function clearSession(): Promise<void> {
  const store = await cookies();
  store.set(COOKIE_NAME, "", { path: "/", maxAge: 0 });
}
