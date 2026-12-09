import * as React from "react";

export interface FieldProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  label: string;
  error?: string;
  hint?: string;
  as?: "input" | "select" | "textarea";
  rows?: number;
  onChange?: React.ChangeEventHandler<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>;
}

export function Field({
  label,
  error,
  hint,
  as = "input",
  rows = 4,
  className,
  children,
  onChange,
  ...props
}: FieldProps) {
  const Common = [
    "w-full bg-var(--surface) border-1px border-var(--line) rounded-[12px]",
    "text-[14px] text-var(--ink)",
    error ? "border-2 border-var(--accent) outline-2 outline-offset-0 outline-var(--accent)" : "",
    className,
  ].join(" ").trim();

  return (
    <div className="w-full mb-0">
      <label className="block text-[12.5px] font-bold mb-[8px]">
        {label}
        {hint && <small className="font-normal text-var(--muted)"> {hint}</small>}
      </label>
      {as === "textarea" ? (
        <textarea
          className={[Common, "px-[16px] py-[14px] resize-vertical leading-[1.5]"].join(" ").trim()}
          rows={rows}
          onChange={onChange as React.ChangeEventHandler<HTMLTextAreaElement>}
          {...(props as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
        />
      ) : as === "select" ? (
        <select
          className={[Common, "px-[16px] h-[52px]"].join(" ").trim()}
          onChange={onChange as React.ChangeEventHandler<HTMLSelectElement>}
          {...(props as React.SelectHTMLAttributes<HTMLSelectElement>)}
        >
          {children}
        </select>
      ) : (
        <input
          className={[Common, "px-[16px] h-[52px]"].join(" ").trim()}
          onChange={onChange}
          {...props}
        />
      )}
      {error && (
        <div className="bg-[#fbe6e1] text-[#a33a28] rounded-[10px] px-[14px] py-[10px] text-[13px] mt-[14px] mb-[14px] show">
          {error}
        </div>
      )}
    </div>
  );
}

export interface TextareaFieldProps
  extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "onChange"> {
  label: string;
  error?: string;
  hint?: string;
  rows?: number;
  onChange?: React.ChangeEventHandler<HTMLTextAreaElement>;
}

export function TextareaField({
  label,
  error,
  hint,
  rows = 4,
  className,
  onChange,
  ...props
}: TextareaFieldProps) {
  const Common = [
    "w-full bg-var(--surface) border-1px border-var(--line) rounded-[12px]",
    "text-[14px] text-var(--ink)",
    error ? "border-2 border-var(--accent) outline-2 outline-offset-0 outline-var(--accent)" : "",
    className,
  ].join(" ").trim();

  return (
    <div className="w-full mb-0">
      <label className="block text-[12.5px] font-bold mb-[8px]">
        {label}
        {hint && <small className="font-normal text-var(--muted)"> {hint}</small>}
      </label>
      <textarea
        className={[Common, "px-[16px] py-[14px] resize-vertical leading-[1.5]"].join(" ").trim()}
        rows={rows}
        onChange={onChange}
        {...props}
      />
      {error && (
        <div className="bg-[#fbe6e1] text-[#a33a28] rounded-[10px] px-[14px] py-[10px] text-[13px] mt-[14px] mb-[14px] show">
          {error}
        </div>
      )}
    </div>
  );
}
