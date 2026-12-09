"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { setFlash } from "@/lib/flash";
import { getOrgQuestions } from "@/lib/queries/applications";
import { createApplication } from "@/lib/queries/applications";
import { getUser } from "@/lib/queries/auth";
import { createNotification } from "@/lib/queries/notifications";
import { getOrgMemberIds } from "@/lib/queries/notifications";

export interface ApplyState {
  error: string | null;
  ok: boolean;
}

export async function applyToOrg(
  prev: ApplyState | null,
  formData: FormData,
): Promise<ApplyState> {
  const user = await getSession();
  if (!user) {
    return { error: "You must be signed in to apply.", ok: false };
  }

  const orgId = Number(formData.get("orgId"));
  const intro = String(formData.get("intro") || "");

  // Fetch questions for this org
  const questions = await getOrgQuestions(orgId);
  if (questions.length > 5) {
    return { error: "This organization has too many application questions.", ok: false };
  }

  // Build answers
  const answers = questions.map((q) => ({
    position: q.position,
    question: q.question,
    answer: String(formData.get(`answer_${q.position}`) || ""),
  }));

  // Check for existing application (unique per org+user)
  const existing = await db.query(
    "SELECT id, status FROM applications WHERE org_id = ? AND user_id = ?",
    [orgId, user.id],
  );
  const rows = existing[0] as any[];
  if (rows.length > 0) {
    const existingApp = rows[0];
    if (existingApp.status === "pending") {
      return { error: "You already have a pending application to this organization.", ok: false };
    }
    // If rejected, allow re-apply — delete old and create new
    await db.query("DELETE FROM application_answers WHERE application_id = ?", [existingApp.id]);
    await db.query("DELETE FROM applications WHERE id = ?", [existingApp.id]);
  }

  const appId = await createApplication({
    orgId,
    userId: user.id,
    intro: intro || null,
    answers,
  });

  // Notify org members + adviser of the org
  const memberIds = await getOrgMemberIds(orgId);
  const [adviserRows] = await db.query(
    "SELECT id FROM users WHERE org_id = ? AND role = 'adviser'",
    [orgId],
  );
  const adviserIds = (adviserRows as any[]).map((r) => r.id);
  const allNotifyIds = [...new Set([...memberIds, ...adviserIds])];
  for (const mid of allNotifyIds) {
    await createNotification(mid, `${user.name} applied to join your organization.`);
  }

  await setFlash("Application submitted successfully.", "ok");
  return { error: null, ok: true };
}
