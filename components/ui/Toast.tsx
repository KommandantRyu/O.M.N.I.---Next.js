"use client";

import * as React from "react";

export interface ToastProps {
  flash: { msg: string; type: "ok" | "err" } | null;
}

export function Toast({ flash }: ToastProps) {
  const [show, setShow] = React.useState(!!flash);
  React.useEffect(() => {
    if (!flash) { setShow(false); return; }
    setShow(true);
    const t = setTimeout(() => setShow(false), 4000);
    return () => clearTimeout(t);
  }, [flash]);
  if (!show || !flash) return null;
  return (
    <div
      className={`fixed bottom-[24px] left-1/2 -translate-x-1/2 z-[100] px-[14px] py-[10px] rounded-[10px] text-[13px] font-medium shadow-[0_18px_50px_rgba(0,0,0,0.22)] animate-[fadeIn_0.3s_ease-out] ${
        flash.type === "ok"
          ? "bg-[#fff6dc] border border-var(--yellow) text-var(--ink)"
          : "bg-[#fbe6e1] text-[#a33a28]"
      }`}
    >
      {flash.msg}
    </div>
  );
}
