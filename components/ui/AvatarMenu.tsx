"use client";

import * as React from "react";
import { Icon } from "../icons/Icon";

export interface AvatarMenuProps {
  name: string;
  avatar: string | null;
  onLogout: () => void;
}

export function AvatarMenu({ name, avatar, onLogout }: AvatarMenuProps) {
  const [open, setOpen] = React.useState(false);
  const initials = (n: string) =>
    n
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase() || "?";

  return (
    <div className="relative dd" onClick={() => setOpen(!open)}>
      <div
        className="w-[48px] h-[48px] rounded-full bg-var(--salmon) text-var(--green) font-bold text-[14px] flex items-center justify-center cursor-pointer hover:bg-var(--green) hover:text-white transition-colors"
        aria-label="Account"
      >
        {avatar ? <img src={avatar} alt="" className="w-full h-full rounded-full object-cover" /> : initials(name)}
      </div>
      {open && (
        <div className="dd-menu absolute right-0 top-full mt-[10px] w-[220px] bg-var(--surface) border-1px border-var(--line) rounded-[16px] p-[8px] shadow-[0_18px_50px_rgba(0,0,0,0.22)] z-60">
          <div className="dd-title font-bold text-[13px] px-[12px] py-[10px]">{name}</div>
          <button
            onClick={() => {
              setOpen(false);
              onLogout();
            }}
            className="w-full flex items-center gap-[10px] px-[12px] py-[10px] rounded-[10px] text-[14px] text-left hover:bg-var(--bg)"
          >
            <Icon name="logout" size={16} /> Sign out
          </button>
        </div>
      )}
    </div>
  );
}
