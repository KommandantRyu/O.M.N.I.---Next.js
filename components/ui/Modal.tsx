"use client";

import * as React from "react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

export function Modal({ open, onClose, children }: ModalProps) {
  if (!open) return null;
  return (
    <>
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center"
        onClick={onClose}
      />
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-[16px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="bg-var(--surface) border-1px border-var(--line) rounded-[28px] p-[48px_52px_44px] max-w-[550px] w-full shadow-[0_30px_80px_rgba(0,0,0,0.25)]"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={onClose}
            className="absolute right-[24px] top-[24px] w-[40px] h-[40px] rounded-full bg-var(--surface) border border-var(--line) flex items-center justify-center hover:bg-var(--green) hover:text-white transition-colors"
            aria-label="Close"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
          {children}
        </div>
      </div>
    </>
  );
}
