"use client";

import * as React from "react";

export interface ThemeToggleProps {
  theme: "light" | "dark";
  onToggle: () => void;
}

export function ThemeToggle({ theme, onToggle }: ThemeToggleProps) {
  return (
    <div
      className="flex gap-[6px] mt-[14px] px-[5px] bg-var(--bg) border-1px border-var(--line) rounded-[14px]"
      role="group"
      aria-label="Appearance"
    >
      <button
        onClick={() => {
          if (theme === "light") onToggle();
        }}
        className={[
          "inline-flex items-center gap-[8px] h-[40px] px-[18px] rounded-[10px] font-bold text-[13.5px]",
          theme === "light"
            ? "bg-var(--surface) text-var(--ink) shadow-[0_2px_8px_rgba(0,0,0,0.08)]"
            : "text-var(--muted)",
        ].join(" ").trim()}
        aria-pressed={theme === "light"}
      >
        <span className="th-sun">☀</span>
        <span className="th-moon" style={{ display: theme === "dark" ? "block" : "none" }}>
          🌙
        </span>
        Light
      </button>
      <button
        onClick={() => {
          if (theme === "dark") onToggle();
        }}
        className={[
          "inline-flex items-center gap-[8px] h-[40px] px-[18px] rounded-[10px] font-bold text-[13.5px]",
          theme === "dark"
            ? "bg-var(--surface) text-var(--ink) shadow-[0_2px_8px_rgba(0,0,0,0.08)]"
            : "text-var(--muted)",
        ].join(" ").trim()}
        aria-pressed={theme === "dark"}
      >
        <span className="th-moon">🌙</span>
        <span className="th-sun" style={{ display: theme === "light" ? "block" : "none" }}>
          ☀
        </span>
        Dark
      </button>
    </div>
  );
}
