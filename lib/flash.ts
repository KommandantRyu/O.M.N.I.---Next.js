/* O.M.N.I — cookie-based flash, porting express-session flash.
 * An action sets the `omni_flash` cookie; the portal layout reads + clears it
 * and renders <Toast>. Same UX as today's session flash.
 */
import { cookies } from "next/headers";

export interface Flash {
  msg: string;
  type: "ok" | "err";
}

const FLASH_COOKIE = "omni_flash";

export async function setFlash(msg: string, type: "ok" | "err" = "ok"): Promise<void> {
  const store = await cookies();
  store.set(FLASH_COOKIE, JSON.stringify({ msg, type }), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60,
  });
}

export async function getFlash(): Promise<Flash | null> {
  const store = await cookies();
  const raw = store.get(FLASH_COOKIE)?.value;
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Flash;
  } catch {
    return null;
  }
}

export async function clearFlash(): Promise<void> {
  const store = await cookies();
  store.set(FLASH_COOKIE, "", { path: "/", maxAge: 0 });
}
