"use client";

import * as React from "react";

export interface SearchBoxProps {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  wide?: boolean;
  showShortcut?: boolean;
}

export function SearchBox({
  value,
  onChange,
  placeholder = "Search…",
  wide = false,
  showShortcut = false,
}: SearchBoxProps) {
  return (
    <div
      className={[
        "flex items-center gap-[10px]",
        wide ? "w-[475px] w-full" : "w-[230px]",
        "h-[48px] px-3 pr-[16px] bg-var(--bg) border-1px border-var(--line) rounded-[12px] text-var(--muted)",
      ].join(" ").trim()}
    >
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="border-none bg-transparent outline-none h-full w-full px-0 text-[14px] text-var(--ink)"
      />
      {showShortcut && (
        <kbd className="text-[11px] font-['DM_Sans'] border-1px border-var(--line) bg-var(--surface) rounded-[6px] px-[3px] py-[7px] whitespace-nowrap text-var(--muted)">
          / k
        </kbd>
      )}
    </div>
  );
}
