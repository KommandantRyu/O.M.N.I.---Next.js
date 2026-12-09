/* O.M.N.I — validation helpers, ported from forloop/utils.js */

export const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;
export const ROLES = ["student", "adviser"] as const;
export type Role = (typeof ROLES)[number];

/* Trimmed string, optionally cut to `max` characters. */
export function text(value: unknown, max?: number): string {
  const s = String(value || "").trim();
  return max ? s.slice(0, max) : s;
}

/* Trimmed, lowercased email. */
export function cleanEmail(value: unknown): string {
  return text(value).toLowerCase();
}

export interface ValidationResult {
  ok: boolean;
  message: string | null;
  values?: Record<string, string>;
}

export function validateRegistration(form: {
  role: Role;
  name: string;
  email: string;
  password: string;
  orgName: string;
}): ValidationResult {
  if (!form.name || !form.email) {
    return { ok: false, message: "Enter your full name and university email." };
  }
  if (!EMAIL_PATTERN.test(form.email)) {
    return { ok: false, message: "Enter a valid email address." };
  }
  if (form.password.length < 6) {
    return { ok: false, message: "Use a password with at least 6 characters." };
  }
  if (form.role === "adviser" && !form.orgName) {
    return { ok: false, message: "Enter your organization name." };
  }
  return { ok: true, message: null };
}
