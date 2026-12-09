"use server";

/* O.M.N.I — admin server actions. */
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { setFlash } from "@/lib/flash";
import { getUser } from "@/lib/queries/auth";
import {
  upsertOrganization,
  deleteOrganization,
} from "@/lib/queries/orgs";
import {
  getOrgQuestions,
  saveOrgQuestions,
  getPendingApplications,
  reviewApplication,
} from "@/lib/queries/applications";
import {
  createEvent as createEventQuery,
  updateEvent as updateEventQuery,
  deleteEvent as deleteEventQuery,
  getOrgEvents,
  saveEventProgram,
} from "@/lib/queries/events";
import {
  getOrgMembers,
  inviteMember,
  changeMemberRole,
  removeMember,
} from "@/lib/queries/members";
import {
  createAnnouncement as createAnnouncementQuery,
  deleteAnnouncement as deleteAnnouncementQuery,
} from "@/lib/queries/announcements";
import { saveAttendance } from "@/lib/queries/rsvps";
import { createNotification } from "@/lib/queries/notifications";
import { getOrgMemberIds } from "@/lib/queries/notifications";
import { parseProgram } from "@/lib/program";

/* ---------- Helpers ---------- */

async function requireAdviserOrg(): Promise<{ user: any; orgId: number } | null> {
  const user = await getSession();
  if (!user || user.role !== "adviser") return null;
  const orgId = user.org_id;
  if (!orgId) return null;
  return { user, orgId };
}

/* ---------- Organization ---------- */

export interface OrgState {
  error: string | null;
}

export async function saveOrganization(
  prev: { error: string | null } | null,
  formData: FormData,
): Promise<{ error: string | null }> {
  const ctx = await requireAdviserOrg();
  if (!ctx) return { error: "Adviser access required." };

  const id = formData.get("orgId") ? Number(formData.get("orgId")) : undefined;
  const name = String(formData.get("name") || "");
  const description = String(formData.get("description") || "");
  const category = String(formData.get("category") || "Technology");
  const tags = String(formData.get("tags") || "");
  const eligibility = String(formData.get("eligibility") || "International");
  const color = String(formData.get("color") || "teal");
  const meeting_schedule = String(formData.get("meeting_schedule") || "");

  if (!name) return { error: "Organization name is required." };

  await upsertOrganization({
    id,
    name,
    description,
    category,
    tags,
    eligibility,
    color: color as any,
    meeting_schedule,
  });

  await setFlash("Organization saved.", "ok");
  return { error: null };
}

export async function deleteOrgAction(orgId: number): Promise<never> {
  const ctx = await requireAdviserOrg();
  if (!ctx) redirect("/admin");
  if (ctx.orgId !== orgId) redirect("/admin");
  await deleteOrganization(orgId);
  await setFlash("Organization deleted.", "ok");
  redirect("/admin");
}

/* ---------- Members ---------- */

export async function inviteMemberAction(
  prev: { error: string | null } | null,
  formData: FormData,
): Promise<{ error: string | null }> {
  const ctx = await requireAdviserOrg();
  if (!ctx) return { error: "Adviser access required." };

  const email = String(formData.get("email") || "").toLowerCase();
  const roleTitle = String(formData.get("role_title") || "Member");

  if (!email) return { error: "Email is required." };

  const newId = await inviteMember(ctx.orgId, email, roleTitle);
  if (!newId) {
    return { error: "No user with that email exists. They must sign up first." };
  }

  const u = await getUser(newId);
  if (u) {
    await createNotification(
      newId,
      `You have been invited to join an organization.`,
    );
  }

  await setFlash("Member invited.", "ok");
  return { error: null };
}

export async function changeMemberRoleAction(
  prev: { error: string | null } | null,
  formData: FormData,
): Promise<{ error: string | null }> {
  const ctx = await requireAdviserOrg();
  if (!ctx) return { error: "Adviser access required." };

  const userId = Number(formData.get("userId"));
  const roleTitle = String(formData.get("role_title") || "");

  if (!roleTitle) return { error: "Role is required." };

  await changeMemberRole(ctx.orgId, userId, roleTitle);
  await setFlash("Member role updated.", "ok");
  return { error: null };
}

export async function removeMemberAction(
  prev: { error: string | null } | null,
  formData: FormData,
): Promise<{ error: string | null }> {
  const ctx = await requireAdviserOrg();
  if (!ctx) return { error: "Adviser access required." };

  const userId = Number(formData.get("userId"));
  await removeMember(ctx.orgId, userId);
  await setFlash("Member removed.", "ok");
  return { error: null };
}

export async function addOfficerAction(
  prev: { error: string | null } | null,
  formData: FormData,
): Promise<{ error: string | null }> {
  const ctx = await requireAdviserOrg();
  if (!ctx) return { error: "Adviser access required." };

  const roleTitle = String(formData.get("role_title") || "").trim();
  const precedenceRaw = String(formData.get("precedence") || "6");
  const precedence = Number(precedenceRaw);

  if (!roleTitle) return { error: "Role title is required." };

  await db.query(
    "INSERT INTO org_roles (org_id, role_title, precedence, is_officer) VALUES (?, ?, ?, 1)",
    [ctx.orgId, roleTitle, precedence],
  );

  await setFlash("Officer role added.", "ok");
  return { error: null };
}

export async function removeOfficerAction(
  prev: { error: string | null } | null,
  formData: FormData,
): Promise<{ error: string | null }> {
  const ctx = await requireAdviserOrg();
  if (!ctx) return { error: "Adviser access required." };

  const roleId = Number(formData.get("roleId"));
  await db.query("DELETE FROM org_roles WHERE id = ? AND org_id = ?", [roleId, ctx.orgId]);
  await setFlash("Officer role removed.", "ok");
  return { error: null };
}

/* ---------- Applications ---------- */

export interface AppReviewState {
  error: string | null;
}

export async function reviewApplicationAction(
  prev: AppReviewState | null,
  formData: FormData,
): Promise<AppReviewState> {
  const ctx = await requireAdviserOrg();
  if (!ctx) return { error: "Adviser access required." };

  const appId = Number(formData.get("appId"));
  const action = String(formData.get("action") || ""); // 'approve' | 'reject'

  if (action !== "approve" && action !== "reject") {
    return { error: "Invalid action." };
  }

  const status = action === "approve" ? "approved" : "rejected";
  await reviewApplication(appId, status);

  if (status === "approved") {
    const [appRows] = await db.query(
      "SELECT org_id, user_id FROM applications WHERE id = ?",
      [appId],
    );
    const app = (appRows as any[])[0];
    if (app) {
      await db.query(
        "INSERT IGNORE INTO memberships (org_id, user_id, role_title) VALUES (?, ?, 'Member')",
        [app.org_id, app.user_id],
      );
      await createNotification(
        app.user_id,
        `Your application to join was approved! Welcome to the organization.`,
      );
    }
  } else {
    const [appRows] = await db.query(
      "SELECT user_id FROM applications WHERE id = ?",
      [appId],
    );
    const app = (appRows as any[])[0];
    if (app) {
      await createNotification(
        app.user_id,
        "Your application was declined. You may apply again.",
      );
    }
  }

  await setFlash(`Application ${status}.`, "ok");
  return { error: null };
}

export async function saveQuestionsAction(
  prev: { error: string | null } | null,
  formData: FormData,
): Promise<{ error: string | null }> {
  const ctx = await requireAdviserOrg();
  if (!ctx) return { error: "Adviser access required." };

  const questions: string[] = [];
  const positions = formData.getAll("position[]") as string[];
  const texts = formData.getAll("question[]") as string[];

  for (let i = 0; i < positions.length; i++) {
    const q = texts[i]?.trim();
    if (q) questions.push(q);
  }

  if (questions.length > 5) {
    return { error: "Maximum 5 questions allowed." };
  }

  await saveOrgQuestions(ctx.orgId, questions);
  await setFlash("Application questions saved.", "ok");
  return { error: null };
}

/* ---------- Events ---------- */

export interface EventActionState {
  error: string | null;
}

export async function createEvent(
  prev: { error: string | null } | null,
  formData: FormData,
): Promise<EventActionState> {
  const ctx = await requireAdviserOrg();
  if (!ctx) return { error: "Adviser access required." };

  const title = String(formData.get("title") || "");
  const eventDate = String(formData.get("eventDate") || "");
  const eventTime = String(formData.get("eventTime") || "") || null;
  const location = String(formData.get("location") || "");
  const description = String(formData.get("description") || "") || null;
  const status = String(formData.get("status") || "draft") as "draft" | "published";
  const capacityRaw = String(formData.get("capacity") || "");
  const capacity = capacityRaw ? Number(capacityRaw) : null;

  if (!title || !eventDate) return { error: "Title and date are required." };

  const id = await createEventQuery({
    orgId: ctx.orgId,
    title,
    eventDate,
    eventTime,
    location,
    description,
    status,
    capacity,
  });

  const programText = String(formData.get("program_text") || "");
  if (programText.trim()) {
    const segments = parseProgram(programText);
    await saveEventProgram(id, segments);
  }

  if (status === "published") {
    const memberIds = await getOrgMemberIds(ctx.orgId);
    for (const mid of memberIds) {
      await createNotification(mid, `New event published: ${title}`);
    }
  }

  await setFlash("Event created.", "ok");
  return { error: null };
}

export async function updateEvent(
  prev: { error: string | null } | null,
  formData: FormData,
): Promise<EventActionState> {
  const ctx = await requireAdviserOrg();
  if (!ctx) return { error: "Adviser access required." };

  const id = Number(formData.get("eventId"));
  const title = String(formData.get("title") || "");
  const eventDate = String(formData.get("eventDate") || "");
  const eventTime = String(formData.get("eventTime") || "") || null;
  const location = String(formData.get("location") || "");
  const description = String(formData.get("description") || "") || null;
  const status = String(formData.get("status") || "draft") as "draft" | "published";
  const capacityRaw = String(formData.get("capacity") || "");
  const capacity = capacityRaw ? Number(capacityRaw) : null;

  const orgEvents = await getOrgEvents(ctx.orgId);
  if (!orgEvents.find((e) => e.id === id)) {
    return { error: "Event not found or access denied." };
  }
  const prevStatus = orgEvents.find((e) => e.id === id)?.status;

  await updateEventQuery(id, {
    title,
    eventDate,
    eventTime,
    location,
    description,
    status,
    capacity,
  });

  const programText = String(formData.get("program_text") || "");
  if (programText.trim()) {
    const segments = parseProgram(programText);
    await saveEventProgram(id, segments);
  } else {
    await saveEventProgram(id, []);
  }

  if (status === "published" && prevStatus !== "published") {
    const memberIds = await getOrgMemberIds(ctx.orgId);
    for (const mid of memberIds) {
      await createNotification(mid, `New event published: ${title}`);
    }
  }

  await setFlash("Event updated.", "ok");
  return { error: null };
}

export async function deleteEvent(
  prev: { error: string | null } | null,
  formData: FormData,
): Promise<EventActionState> {
  const ctx = await requireAdviserOrg();
  if (!ctx) return { error: "Adviser access required." };

  const id = Number(formData.get("eventId"));
  await deleteEventQuery(id);
  await setFlash("Event deleted.", "ok");
  return { error: null };
}

/* ---------- Attendance ---------- */

export async function saveAttendanceAction(
  prev: { error: string | null } | null,
  formData: FormData,
): Promise<{ error: string | null }> {
  const ctx = await requireAdviserOrg();
  if (!ctx) return { error: "Adviser access required." };

  const eventId = Number(formData.get("eventId"));
  const userIds = formData.getAll("userId[]") as string[];
  const attendedValues = formData.getAll("attended[]") as string[];

  const records = userIds.map((uid, i) => ({
    userId: Number(uid),
    attended: attendedValues[i] === "1",
  }));

  await saveAttendance(eventId, records);
  await setFlash("Attendance saved.", "ok");
  return { error: null };
}

/* ---------- Announcements ---------- */

export interface AnnouncementState {
  error: string | null;
}

export async function createAnnouncement(
  prev: { error: string | null } | null,
  formData: FormData,
): Promise<AnnouncementState> {
  const ctx = await requireAdviserOrg();
  if (!ctx) return { error: "Adviser access required." };

  const title = String(formData.get("title") || "");
  const body = String(formData.get("body") || "") || null;
  const kind = String(formData.get("kind") || "update") as "update" | "recruitment";
  const closesOn = String(formData.get("closesOn") || "") || null;

  if (!title) return { error: "Title is required." };

  await createAnnouncementQuery({
    orgId: ctx.orgId,
    title,
    body,
    kind,
    closesOn,
  });

  if (kind === "update") {
    const memberIds = await getOrgMemberIds(ctx.orgId);
    for (const mid of memberIds) {
      await createNotification(mid, `New announcement: ${title}`);
    }
  }

  await setFlash("Announcement posted.", "ok");
  return { error: null };
}

export async function deleteAnnouncementAction(
  prev: { error: string | null } | null,
  formData: FormData,
): Promise<{ error: string | null }> {
  const ctx = await requireAdviserOrg();
  if (!ctx) return { error: "Adviser access required." };

  const id = Number(formData.get("id"));
  await deleteAnnouncementQuery(id);
  return { error: null };
}

/* Re-export queries used by pages */
export { getOrgQuestions, saveOrgQuestions };
