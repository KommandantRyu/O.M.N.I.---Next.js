"use client";

import { useActionState, useEffect, useState } from "react";
import { saveOrganization } from "@/actions/admin";
import { Icon } from "@/components/icons/Icon";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";

interface OrgData {
  id: number;
  name: string;
  description: string | null;
  category: string;
  tags: string;
  eligibility: string;
  color: string;
  logo_img: string;
  logo_style: string;
  meeting_schedule: string;
  satisfaction: string;
}

const ORG_COLORS = [
  "yellow", "teal", "lime", "lilac", "salmon", "sky", "rose",
  "sand", "black", "red", "brown", "orange", "white",
];

export default function AdminOrganization() {
  const [org, setOrg] = useState<OrgData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saveState, saveAction, savePending] = useActionState(
    (prev: { error: string | null } | null, fd: FormData) =>
      saveOrganization(prev as any, fd),
    { error: null },
  );

  useEffect(() => {
    loadOrg();
  }, []);

  async function loadOrg() {
    const res = await fetch("/api/admin/organization");
    if (!res.ok) return;
    const data = (await res.json()) as OrgData;
    setOrg(data);
    setLoading(false);
  }

  if (loading) return <div className="flex items-center justify-center h-[400px]"><div className="round animate-spin" /></div>;
  if (!org) return <div className="flex items-center justify-center h-[400px]">No organization found.</div>;

  return (
    <div className="space-y-[24px]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[38px] font-bold">Organization</h1>
          <p className="text-var(--muted) text-[14px]">Edit your organization&apos;s profile.</p>
        </div>
      </div>

      {saveState.error && (
        <div className="bg-[#fbe6e1] text-[#a33a28] rounded-[10px] px-[14px] py-[10px] text-[13px] show">{saveState.error}</div>
      )}

      <div className="card">
        <div className="p-[24px]">
          <form action={saveAction}>
            <input type="hidden" name="orgId" value={String(org.id)} />
            <Field label="Name" name="name" defaultValue={org.name} required />
            <Field label="Description" name="description" as="textarea" rows={3} defaultValue={org.description || ""} />
            <Field label="Category" name="category" defaultValue={org.category} required />
            <Field label="Tags" name="tags" defaultValue={org.tags || ""} hint="Comma-separated" />
            <Field label="Eligibility" name="eligibility" defaultValue={org.eligibility} required />
            <Field label="Meeting schedule" name="meeting_schedule" defaultValue={org.meeting_schedule || ""} />

            <label className="block text-[12.5px] font-bold mb-[8px]">Brand color</label>
            <div className="flex gap-[10px] mb-[16px]">
              {ORG_COLORS.map((c) => (
                <label key={c} className="cursor-pointer">
                  <input
                    type="radio"
                    name="color"
                    value={c}
                    defaultChecked={org.color === c}
                    className="hidden"
                  />
                  <div
                    className={`w-[36px] h-[36px] rounded-full border-[2px] border-transparent ${org.color === c ? "border-var(--ink)" : ""} shadow-sm`}
                    style={{ backgroundColor: getColorHex(c) }}
                  />
                </label>
              ))}
            </div>

            <div className="flex gap-[10px] mt-[24px]">
              <Button type="button" variant="outline" disabled={savePending}>
                Cancel
              </Button>
              <Button type="submit" variant="default" disabled={savePending}>
                {savePending ? "Saving…" : "Save changes"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

function getColorHex(color: string): string {
  const map: Record<string, string> = {
    yellow: "#ffd04a", teal: "#a8d8d0", lime: "#b8dc6f", lilac: "#c5b0d6",
    salmon: "#e8957f", sky: "#9cc9ee", rose: "#f0b3c8", sand: "#e6d3a8",
    black: "#1a1d1c", red: "#d63b33", brown: "#7a4b2d", orange: "#f58a2e",
    white: "#fff",
  };
  return map[color] || "#fff";
}
