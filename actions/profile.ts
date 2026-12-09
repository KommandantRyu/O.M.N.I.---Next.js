"use server";

import { db } from "@/lib/db";
import { text, cleanEmail } from "@/lib/validators";
import { getUser } from "@/lib/queries/auth";
import { setSession } from "@/lib/session";
import { setFlash } from "@/lib/flash";
import { writeFile, unlink } from "fs/promises";
import { join } from "path";
import { randomBytes, scrypt, timingSafeEqual } from "crypto";

export interface ProfileState {
  error: string | null;
  ok?: boolean;
}

function hashPassword(password: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const salt = randomBytes(16).toString("hex");
    scrypt(String(password), salt, 64, (err, key) => {
      if (err) return reject(err);
      resolve(`${salt}:${key.toString("hex")}`);
    });
  });
}

function verifyPassword(password: string, stored: string): Promise<boolean> {
  return new Promise((resolve) => {
    const [salt, key] = String(stored).split(":");
    if (!salt || !key) return resolve(false);
    scrypt(password, salt, 64, (err, attempt) => {
      if (err) return resolve(false);
      const saved = Buffer.from(key, "hex");
      resolve(saved.length === attempt.length && timingSafeEqual(saved, attempt));
    });
  });
}

/* POST /student-info — complete onboarding. */
export async function saveStudentInfo(
  prev: { error: string | null } | null,
  formData: FormData,
): Promise<{ error: string | null }> {
  const userId = Number(formData.get("userId") || formData.get("id"));
  const student_id = text(formData.get("student_id"));
  const program = text(formData.get("program"));
  const year_level = Number(text(formData.get("year_level")) || 1);
  const contact = text(formData.get("contact")) || null;
  const college = text(formData.get("college")) || null;
  const bio = text(formData.get("bio")) || null;
  const hobbies = text(formData.get("hobbies")) || null;

  if (!student_id || !program) {
    return { error: "Student ID and program are required." };
  }

  await db.query(
    `UPDATE users
     SET student_id = ?, program = ?, year_level = ?, contact = ?, college = ?, bio = ?, hobbies = ?, profile_complete = 1
     WHERE id = ?`,
    [student_id, program, year_level, contact, college, bio, hobbies, userId],
  );

  const user = await getUser(userId);
  if (user) {
    await setSession({
      id: user.id,
      name: user.full_name,
      role: user.role,
      org_id: user.org_id,
      avatar: user.avatar,
    });
  }

  return { error: null };
}

/* POST /profile — update profile details. */
export async function saveProfile(
  prev: { error: string | null } | null,
  formData: FormData,
): Promise<{ error: string | null }> {
  const userId = Number(formData.get("userId"));
  const full_name = text(formData.get("full_name"));
  const email = cleanEmail(formData.get("email"));
  const student_id = text(formData.get("student_id")) || null;
  const program = text(formData.get("program"));
  const year_level = Number(text(formData.get("year_level")) || 1);
  const contact = text(formData.get("contact")) || null;
  const college = text(formData.get("college")) || null;
  const bio = text(formData.get("bio")) || null;
  const hobbies = text(formData.get("hobbies")) || null;

  if (!full_name || !email || !program) {
    return { error: "Full name, email, and program are required." };
  }

  await db.query(
    `UPDATE users
     SET full_name = ?, email = ?, student_id = ?, program = ?, year_level = ?, contact = ?, college = ?, bio = ?, hobbies = ?
     WHERE id = ?`,
    [full_name, email, student_id, program, year_level, contact, college, bio, hobbies, userId],
  );

  const user = await getUser(userId);
  if (user) {
    await setSession({
      id: user.id,
      name: user.full_name,
      role: user.role,
      org_id: user.org_id,
      avatar: user.avatar,
    });
  }

  return { error: null };
}

/* POST /profile/password — change password (verify current). */
export async function changePassword(
  prev: { error: string | null; ok: boolean } | null,
  formData: FormData,
): Promise<{ error: string | null; ok: boolean }> {
  const userId = Number(formData.get("userId"));
  const current = String(formData.get("current_password") || "");
  const newPassword = String(formData.get("new_password") || "");
  const confirm = String(formData.get("confirm_password") || "");

  if (!current || !newPassword || !confirm) {
    return { error: "All password fields are required.", ok: false };
  }
  if (newPassword.length < 6) {
    return { error: "New password must be at least 6 characters.", ok: false };
  }
  if (newPassword !== confirm) {
    return { error: "New password and confirmation do not match.", ok: false };
  }

  const user = await getUser(userId);
  if (!user) {
    return { error: "User not found.", ok: false };
  }

  const ok = await verifyPassword(current, user.password_hash || "");
  if (!ok) {
    return { error: "Current password is incorrect.", ok: false };
  }

  const hash = await hashPassword(newPassword);
  await db.query("UPDATE users SET password_hash = ? WHERE id = ?", [hash, userId]);

  return { error: null, ok: true };
}

/* POST /upload/avatar — upload avatar image. */
export async function uploadAvatar(
  prev: { error: string | null } | null,
  formData: FormData,
): Promise<{ error: string | null }> {
  const userId = Number(formData.get("userId"));
  const file = formData.get("avatar") as File | null;
  if (!file) {
    return { error: "No file selected." };
  }

  const maxSize = 2 * 1024 * 1024; // 2 MB
  if (file.size > maxSize) {
    return { error: "File must be 2 MB or smaller." };
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const mime = sniffMime(buffer);
  if (!mime || !["image/jpeg", "image/png", "image/webp"].includes(mime)) {
    return { error: "Only JPG, PNG, and WebP images are allowed." };
  }

  const ext = mime === "image/jpeg" ? "jpg" : mime === "image/png" ? "png" : "webp";
  const filename = `u${userId}-${Date.now()}.${ext}`;
  const dir = join(process.cwd(), "public", "uploads");
  const path = join(dir, filename);

  try {
    await writeFile(path, buffer);
  } catch {
    return { error: "Failed to save file." };
  }

  const user = await getUser(userId);
  if (user?.avatar && user.avatar.startsWith("/uploads/")) {
    const oldPath = join(process.cwd(), "public", user.avatar);
    try { await unlink(oldPath); } catch { /* ignore */ }
  }

  await db.query("UPDATE users SET avatar = ? WHERE id = ?", [`/uploads/${filename}`, userId]);

  const updated = await getUser(userId);
  if (updated) {
    await setSession({
      id: updated.id,
      name: updated.full_name,
      role: updated.role,
      org_id: updated.org_id,
      avatar: updated.avatar,
    });
  }

  return { error: null };
}

function sniffMime(buf: Buffer): string | null {
  if (buf.length < 4) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return "image/png";
  if (buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x46) {
    if (buf.length >= 12 && buf[8] === 0x57 && buf[9] === 0x45 && buf[10] === 0x42 && buf[11] === 0x50) {
      return "image/webp";
    }
  }
  return null;
}
