"use client";

import { useActionState, useEffect, useState } from "react";
import { saveProfile, changePassword, uploadAvatar } from "@/actions/profile";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { TextareaField } from "@/components/ui/Field";
import { Icon } from "@/components/icons/Icon";

export interface ProfileData {
  id: number;
  full_name: string;
  email: string;
  role: string;
  student_id: string | null;
  program: string;
  year_level: number;
  contact: string | null;
  college: string | null;
  bio: string | null;
  hobbies: string | null;
  avatar: string | null;
  profile_complete: boolean;
  org_id: number | null;
}

export default function SettingsPage() {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);

  const [profileState, profileAction] = useActionState(
    (prev: { error: string | null } | null, formData: FormData) =>
      saveProfile(prev as { error: string | null } | null, formData),
    { error: null },
  );
  const [avatarState, avatarAction] = useActionState(
    (prev: { error: string | null } | null, formData: FormData) =>
      uploadAvatar(prev as { error: string | null } | null, formData),
    { error: null },
  );
  const [passwordState, passwordAction] = useActionState(
    (prev: { error: string | null; ok: boolean } | null, formData: FormData) =>
      changePassword(prev as { error: string | null; ok: boolean } | null, formData),
    { error: null, ok: false },
  );

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((data) => { setProfile(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading || !profile) {
    return (
      <div className="min-h-svh bg-var(--bg) text-var(--ink) flex items-center justify-center">
        <div className="round animate-spin" />
      </div>
    );
  }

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

      <div className="max-w-[700px] mx-auto px-[16px] py-[30px]">
        <h1 className="text-[32px] font-bold mb-[8px]">Settings</h1>
        <p className="text-var(--muted) mb-[32px]">Manage your profile, password, and appearance.</p>

        <div className="pf-grid">
          <div className="pf-card">
            <h2>Profile</h2>
            {profileState.error && (
              <div className="bg-[#fbe6e1] text-[#a33a28] rounded-[10px] px-[14px] py-[10px] text-[13px] mb-[14px] show">
                {profileState.error}
              </div>
            )}
            <form action={profileAction}>
              <input type="hidden" name="userId" value={String(profile.id)} />
              <Field label="Full name" name="full_name" defaultValue={profile.full_name} required />
              <Field label="University email" type="email" name="email" defaultValue={profile.email} required />
              <Field label="Student ID" name="student_id" defaultValue={profile.student_id || ""} />
              <Field label="Program" name="program" defaultValue={profile.program} required />
              <Field label="Year level" name="year_level" defaultValue={String(profile.year_level)} required />
              <Field label="Contact" name="contact" defaultValue={profile.contact || ""} />
              <Field label="College" name="college" defaultValue={profile.college || ""} />
              <TextareaField label="Bio" name="bio" defaultValue={profile.bio || ""} rows={3} />
              <TextareaField label="Hobbies" name="hobbies" defaultValue={profile.hobbies || ""} rows={3} />
              <Button type="submit" variant="default" className="w-full block mt-[24px]">
                Save changes
              </Button>
            </form>
          </div>

          <div className="pf-card">
            <h2>Avatar</h2>
            <p className="text-var(--muted) text-[13px] mb-[20px]">Upload a profile picture (max 2 MB, JPG/PNG/WebP).</p>
            <form action={avatarAction}>
              <input type="hidden" name="userId" value={String(profile.id)} />
              <label className="block text-[12.5px] font-bold mb-[8px]">Profile photo</label>
              <input
                type="file"
                name="avatar"
                accept="image/*"
                className="block w-full text-sm text-var(--muted) file:mr-4 file:py-[2px] file:px-[10px] file:rounded-[10px] file:border-0 file:text-sm file:font-bold file:bg-var(--tan) file:text-var(--ink) hover:file:bg-var(--line)"
              />
              <Button type="submit" variant="default" className="mt-[14px]">
                Upload avatar
              </Button>
            </form>
          </div>
        </div>

        <div className="pf-card mt-[20px]">
          <h2>Password</h2>
          {passwordState.error && (
            <div className="bg-[#fbe6e1] text-[#a33a28] rounded-[10px] px-[14px] py-[10px] text-[13px] mb-[14px] show">
              {passwordState.error}
            </div>
          )}
          {passwordState.ok && (
            <div className="bg-[#fff6dc] border border-var(--yellow) text-var(--ink) rounded-[10px] px-[14px] py-[10px] text-[13px] mb-[14px] show">
              Password changed successfully.
            </div>
          )}
          <form action={passwordAction}>
            <input type="hidden" name="userId" value={String(profile.id)} />
            <Field label="Current password" type="password" name="current_password" required />
            <Field label="New password" type="password" name="new_password" required hint="At least 6 characters" />
            <Field label="Confirm new password" type="password" name="confirm_password" required />
            <Button type="submit" variant="default" className="w-full block mt-[24px]">
              Change password
            </Button>
          </form>
        </div>

        <div className="pf-theme mt-[20px]">
          <h2>Appearance</h2>
          <p className="text-var(--muted) text-[13px] mb-[10px]">Choose your theme.</p>
        </div>
      </div>
    </div>
  );
}
