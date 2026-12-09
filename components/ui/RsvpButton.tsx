"use client";

import { useActionState, useEffect, useState } from "react";
import { toggleRsvp } from "@/actions/rsvp";
import { Icon } from "@/components/icons/Icon";
import { Button } from "@/components/ui/Button";

interface RsvpButtonProps {
  eventId: number;
}

export function RsvpButton({ eventId }: RsvpButtonProps) {
  const [status, setStatus] = useState<"going" | "waitlist" | null>(null);
  const [rsvpState, rsvpAction, rsvpPending] = useActionState(
    toggleRsvp,
    { error: null, status: null },
  );

  useEffect(() => {
    if (rsvpState.status) setStatus(rsvpState.status);
  }, [rsvpState]);

  const isGoing = status === "going";
  const isWaitlist = status === "waitlist";

  return (
    <Button
      onClick={() => {
        const fd = new FormData();
        fd.append("eventId", String(eventId));
        rsvpAction(fd);
      }}
      variant="default"
      size="small"
      disabled={rsvpPending}
    >
      {rsvpPending ? (
        <span className="flex items-center gap-[8px]">
          <svg className="animate-spin h-[14px] w-[14px]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Updating…
        </span>
      ) : isGoing ? (
        <span className="flex items-center gap-[8px]">
          <Icon name="check" size={16} /> Going
        </span>
      ) : isWaitlist ? (
        <span className="flex items-center gap-[8px]">
          <Icon name="clock" size={16} /> Waitlist
        </span>
      ) : (
        <span className="flex items-center gap-[8px]">
          <Icon name="plus" size={16} /> RSVP
        </span>
      )}
    </Button>
  );
}
