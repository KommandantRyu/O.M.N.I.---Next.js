"use client";

import * as React from "react";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline" | "ghost";
  size?: "default" | "small" | "block";
  asChild?: boolean;
}

const VariantStyles: Record<string, string> = {
  default:
    "bg-var(--green) text-white font-semibold py-3 px-6 rounded-lg transition-all active:scale-95",
  outline:
    "border-2 border-var(--ink) text-var(--ink) font-semibold py-3 px-6 rounded-lg transition-all hover:bg-var(--green) hover:text-white active:scale-95",
  ghost: "text-var(--ink) font-semibold py-3 px-6 rounded-lg hover:bg-var(--tan)",
};

export function Button({
  variant = "default",
  size = "default",
  asChild = false,
  className,
  disabled,
  ...props
}: ButtonProps) {
  const Comp = asChild ? React.Fragment : "button";
  return (
    <Comp
      {...(asChild ? {} : { disabled, type: "button" })}
      className={[
        "inline-flex items-center justify-center gap-2 whitespace-nowrap",
        VariantStyles[variant],
        size === "small" ? "h-10 px-4 text-sm rounded-lg" : "",
        size === "block" ? "w-full h-12" : "",
        disabled ? "opacity-50 cursor-not-allowed" : "",
        className,
      ].join(" ").trim()}
      {...(!asChild ? props : {})}
    >
      {asChild ? React.Children.only(props.children) : props.children}
    </Comp>
  );
}
