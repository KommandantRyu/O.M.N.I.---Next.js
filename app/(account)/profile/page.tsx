"use client";

import { getSession } from "@/lib/session";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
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
  created_at: string;
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((data) => { setProfile(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-svh bg-var(--bg) text-var(--ink) flex items-center justify-center">
        <div className="round animate-spin" />
      </div>
    );
  }
  if (!profile) {
    return (
      <div className="min-h-svh bg-var(--bg) text-var(--ink) flex items-center justify-center">
        <p>Failed to load profile.</p>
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
        <div className="pf-hero">
          <div className="avatar big">
            {profile.avatar ? (
              <img src={profile.avatar} alt="" />
            ) : (
              profile.full_name
                .trim()
                .split(/\s+/)
                .slice(0, 2)
                .map((w) => w[0])
                .join("")
                .toUpperCase() || "?"
            )}
          </div>
          <div className="pf-id">
            <h2>{profile.full_name}</h2>
            <p className="muted">{profile.email}</p>
            <div className="pf-chips mt-[12px]">
              <span className="pf-chip">{profile.role}</span>
              {profile.student_id && <span className="pf-chip">{profile.student_id}</span>}
              <span className="pf-chip">{profile.program}</span>
              <span className="pf-chip">Year {profile.year_level}</span>
            </div>
          </div>
          <a
            href="/settings"
            className="pf-edit btn btn-outline small"
          >
            Edit
          </a>
        </div>

        <div className="pf-grid">
          <div className="pf-card">
            <h2>Account</h2>
            <div className="pf-row">
              <span>Role</span>
              <span className="pf-bio">{profile.role}</span>
            </div>
            <div className="pf-row">
              <span>Email</span>
              <span className="pf-bio">{profile.email}</span>
            </div>
          </div>
          <div className="pf-card">
            <h2>Details</h2>
            <div className="pf-row">
              <span>Program</span>
              <span className="pf-bio">{profile.program}</span>
            </div>
            <div className="pf-row">
              <span>Year level</span>
              <span className="pf-bio">{`${profile.year_level}`}</span>
            </div>
            {profile.college && (
              <div className="pf-row">
                <span>College</span>
                <span className="pf-bio">{profile.college}</span>
              </div>
            )}
            {profile.contact && (
              <div className="pf-row">
                <span>Contact</span>
                <span className="pf-bio">{profile.contact}</span>
              </div>
            )}
          </div>
        </div>

        {(profile.bio || profile.hobbies) && (
          <div className="pf-card mt-[20px]">
            <h2>About you</h2>
            {profile.bio && (
              <div className="pf-row">
                <span>Bio</span>
                <span className="pf-bio">{profile.bio}</span>
              </div>
            )}
            {profile.hobbies && (
              <div className="pf-row">
                <span>Hobbies</span>
                <span className="pf-bio">{profile.hobbies}</span>
              </div>
            )}
          </div>
        )}

        {!profile.profile_complete && (
          <div className="mt-[24px]">
            <Button variant="default" className="w-full" asChild>
              <a href="/student-info">Complete your profile</a>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
