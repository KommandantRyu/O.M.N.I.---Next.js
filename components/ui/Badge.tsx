import * as React from "react";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "pending" | "approved" | "rejected" | "going" | "waitlist";
  className?: string;
}

const VariantStyles: Record<string, string> = {
  pending: "bg-var(--tan) text-var(--ink)",
  approved: "bg-var(--lime) text-var(--ink)",
  rejected: "bg-var(--coral) text-white",
  going: "bg-var(--teal) text-var(--ink)",
  waitlist: "bg-var(--lilac) text-var(--ink)",
};

export function Badge({ variant = "pending", className, children }: BadgeProps) {
  return (
    <span
      className={[
        "text-[11px] font-bold uppercase tracking-wider px-3 py-[0.1rem] rounded-full whitespace-nowrap",
        VariantStyles[variant],
        className,
      ].join(" ").trim()}
    >
      {children}
    </span>
  );
}
