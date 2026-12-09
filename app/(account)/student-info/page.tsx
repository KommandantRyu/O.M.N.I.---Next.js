"use client";

import { useActionState } from "react";
import { saveStudentInfo } from "@/actions/profile";
import { Field, TextareaField } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/icons/Icon";

const DEPARTMENTS = [
  "College of Information Technology",
  "College of Engineering",
  "College of Business & Accountancy",
  "College of Nursing & Health Sciences",
  "College of Arts & Sciences",
  "College of Education",
];

export interface StudentInfoState {
  error: string | null;
}

export default function StudentInfoPage() {
  const [state, action, isPending] = useActionState(
    (prev: StudentInfoState | null, formData: FormData) =>
      saveStudentInfo(prev as StudentInfoState | null, formData),
    { error: null },
  );

  return (
    <div className="min-h-svh bg-var(--bg) text-var(--ink) flex flex-col">
      <nav className="sticky top-0 z-20 bg-var(--surface) border-b-1px border-var(--line)">
        <div className="max-w-[1140px] mx-auto px-[20px] py-[16px] flex items-center justify-between">
          <div className="flex items-center gap-[10px]">
            <a href="/" className="flex items-center gap-[10px]">
              <span className="text-[26px] font-bold tracking-[-0.04em]">O<span className="text-var(--yellow)">M</span>.N.I</span>
            </a>
          </div>
          <div className="flex items-center gap-[10px]">
            <a href="/" className="round hover:bg-var(--green) hover:text-white transition-colors" aria-label="Home">
              <Icon name="grid" size={18} />
            </a>
          </div>
        </div>
      </nav>

      <div className="si-wrap">
        <div className="pf-card">
          <h2 className="text-[28px] font-bold mb-[10px]">Complete your profile</h2>
          <p className="text-var(--muted) mb-[24px]">
            Tell us a bit about yourself so we can show you the right organizations and events.
          </p>
          {state.error && (
            <div className="bg-[#fbe6e1] text-[#a33a28] rounded-[10px] px-[14px] py-[10px] text-[13px] mb-[14px] show">
              {state.error}
            </div>
          )}
          <form action={action}>
            <Field label="Student ID" name="student_id" type="text" required />
            <Field label="Program" name="program" as="select" required defaultValue="Undeclared">
              <option value="Undeclared">Undeclared</option>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </Field>
            <Field label="Year level" name="year_level" as="select" required defaultValue="1">
              <option value="1">1st Year</option>
              <option value="2">2nd Year</option>
              <option value="3">3rd Year</option>
              <option value="4">4th Year</option>
            </Field>
            <Field label="Contact number" name="contact" type="tel" />
            <Field label="College" name="college" />
            <TextareaField label="Bio" name="bio" rows={3} hint="A short bio about you" />
            <TextareaField label="Hobbies" name="hobbies" rows={3} hint="What do you enjoy doing?" />
            <Button type="submit" variant="default" className="w-full block mt-[24px]" disabled={isPending}>
              {isPending ? "Saving…" : "Save and continue"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
