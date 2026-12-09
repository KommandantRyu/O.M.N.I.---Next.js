import * as React from "react";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  flush?: boolean;
  className?: string;
}

export function Card({ flush = false, className, children }: CardProps) {
  return (
    <div
      className={[
        "bg-var(--surface) border-1px border-var(--line) rounded-2xl p-[30px]",
        flush ? "p-0 overflow-hidden" : "",
        className,
      ].join(" ").trim()}
    >
      {children}
    </div>
  );
}

export interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  tight?: boolean;
  className?: string;
}
export function CardHeader({ tight = false, className, children }: CardHeaderProps) {
  return (
    <div
      className={[
        "flex items-end justify-between mb-[20px]",
        tight ? "mb-[8px] mt-[4px] items-center" : "",
        className,
      ].join(" ").trim()}
    >
      {children}
    </div>
  );
}

export interface CardTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
  className?: string;
}
export function CardTitle({ className, children }: CardTitleProps) {
  return (
    <h2 className={["text-[32px] font-semibold mt-[8px]", className].join(" ").trim()}>
      {children}
    </h2>
  );
}
