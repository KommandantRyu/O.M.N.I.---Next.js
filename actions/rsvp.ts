"use server";

import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { setFlash } from "@/lib/flash";
import { toggleRsvp as toggleRsvpQuery } from "@/lib/queries/rsvps";
import { getEvent } from "@/lib/queries/events";
import { createNotification } from "@/lib/queries/notifications";

export interface RsvpState {
  error: string | null;
  status: "going" | "waitlist" | null;
}

export async function toggleRsvp(
  prev: RsvpState | null,
  formData: FormData,
): Promise<RsvpState> {
  const user = await getSession();
  if (!user) {
    return { error: "You must be signed in to RSVP.", status: null };
  }

  const eventId = Number(formData.get("eventId"));

  const newStatus = await toggleRsvpQuery(eventId, user.id);

  if (newStatus === null) {
    const event = await getEvent(eventId, true);
    if (!event) {
      return { error: "Event not found or not available for RSVP.", status: null };
    }
    // Seat freed — someone was promoted from waitlist. Check if current user was promoted.
    const existing = (await db.query(
      "SELECT status FROM rsvps WHERE event_id = ? AND user_id = ?",
      [eventId, user.id],
    ))[0] as any[];
    if (existing.length > 0 && existing[0].status === "going") {
      await setFlash("You are now going.", "ok");
      return { error: null, status: "going" };
    }
    return { error: null, status: null };
  }

  await setFlash(
    newStatus === "going" ? "You're going!" : "You're on the waitlist.",
    "ok",
  );
  return { error: null, status: newStatus };
}
