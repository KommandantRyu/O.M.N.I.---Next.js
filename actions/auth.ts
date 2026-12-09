"use server";

/* O.M.N.I — auth actions: login, register, logout.
 * Passwords use scrypt (same salt:hexkey format as forloop/utils.js).
 * Actions accept (prevState, formData) so they work with React's useActionState.
 */
import { redirect } from "next/navigation";
import { createHmac, randomBytes, scrypt, timingSafeEqual } from "crypto";
import { setSession, clearSession } from "@/lib/session";
import { validateRegistration, cleanEmail, text } from "@/lib/validators";
import {
  getUserByEmail,
  insertUser,
  createStarterOrg,
  getUser,
} from "@/lib/queries/auth";
import { homeFor } from "@/lib/guards";

const KEYLEN = 64;

export interface AuthState {
  error: string | null;
  values: Record<string, string>;
  role: "student" | "adviser";
}

const INITIAL_STATE: AuthState = { error: null, values: {}, role: "student" };

function hashPassword(password: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const salt = randomBytes(16).toString("hex");
    scrypt(String(password), salt, KEYLEN, (err, key) => {
      if (err) return reject(err);
      resolve(`${salt}:${key.toString("hex")}`);
    });
  });
}

function verifyPassword(password: string, stored: string): Promise<boolean> {
  return new Promise((resolve, reject) => {
    const [salt, key] = String(stored).split(":");
    if (!salt || !key) return resolve(false);
    scrypt(String(password), salt, KEYLEN, (err, attempt) => {
      if (err) return reject(err);
      const saved = Buffer.from(key, "hex");
      resolve(saved.length === attempt.length && timingSafeEqual(saved, attempt));
    });
  });
}

/* Login: verify email + password, set session cookie, redirect home. */
export async function login(
  prevState: AuthState | null,
  formData: FormData,
): Promise<AuthState | never> {
  const email = cleanEmail(formData.get("email"));
  const password = String(formData.get("password") || "");

  const user = await getUserByEmail(email);
  if (!user) {
    return {
      error: "Incorrect email or password. Check them and try again.",
      values: { email },
      role: "student",
    };
  }

  const ok = await verifyPassword(password, user.password_hash || "");
  if (!ok) {
    return {
      error: "Incorrect email or password. Check them and try again.",
      values: { email },
      role: "student",
    };
  }

  await setSession({
    id: user.id,
    name: user.full_name,
    role: user.role,
    org_id: user.org_id,
    avatar: user.avatar,
  });

  const url = await homeFor({
    id: user.id,
    name: user.full_name,
    role: user.role,
    org_id: user.org_id || null,
    avatar: user.avatar || null,
  });
  redirect(url);
}

/* Register: validate, create user (and starter org for adviser), set session. */
export async function register(
  prevState: AuthState | null,
  formData: FormData,
): Promise<AuthState | never> {
  const roleRaw = String(formData.get("role") || "student");
  const role: "student" | "adviser" =
    roleRaw === "adviser" ? "adviser" : "student";
  const form = {
    role,
    name: text(formData.get("full_name")),
    email: cleanEmail(formData.get("email")),
    password: String(formData.get("password") || ""),
    orgName: text(formData.get("org_name")),
  };

  const validation = validateRegistration(form);
  if (!validation.ok) {
    return {
      error: validation.message,
      values: { full_name: form.name, email: form.email, org_name: form.orgName },
      role: form.role,
    };
  }

  const taken = await getUserByEmail(form.email);
  if (taken) {
    return {
      error: "An account with that email already exists. Sign in instead.",
      values: { full_name: form.name, email: form.email, org_name: form.orgName },
      role: form.role,
    };
  }

  let orgId: number | null = null;
  if (form.role === "adviser") {
    orgId = await createStarterOrg(form.orgName);
  }

  const hash = await hashPassword(form.password);
  const newId = await insertUser({
    full_name: form.name,
    email: form.email,
    role: form.role,
    org_id: orgId,
    password_hash: hash,
  });

  const created = await getUser(newId);
  if (!created) {
    return { error: "Account creation failed. Try again.", values: form, role: form.role };
  }

  await setSession({
    id: created.id,
    name: created.full_name,
    role: created.role,
    org_id: created.org_id,
    avatar: created.avatar,
  });

  const url = await homeFor({
    id: created.id,
    name: created.full_name,
    role: created.role,
    org_id: created.org_id || null,
    avatar: created.avatar || null,
  });
  redirect(url);
}

/* Logout: clear session cookie, redirect to /. */
export async function logout(): Promise<never> {
  await clearSession();
  redirect("/");
}

