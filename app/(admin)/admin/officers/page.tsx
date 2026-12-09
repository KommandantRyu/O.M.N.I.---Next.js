"use client";

import { useActionState, useEffect, useState } from "react";
import { Icon } from "@/components/icons/Icon";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";

interface OrgRole {
  id: number;
  org_id: number;
  role_title: string;
  precedence: number;
  is_officer: boolean;
}

export default function AdminOfficers() {
  const [roles, setRoles] = useState<OrgRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [newRole, setNewRole] = useState("");
  const [newPrecedence, setNewPrecedence] = useState("6");

  useEffect(() => {
    loadRoles();
  }, []);

  async function loadRoles() {
    const res = await fetch("/api/admin/officers");
    if (!res.ok) return;
    const data = (await res.json()) as OrgRole[];
    setRoles(data.sort((a, b) => a.precedence - b.precedence));
    setLoading(false);
  }

  async function addRole(fd: FormData) {
    // Placeholder - officers management would need server actions added
    console.log("Add role", fd);
  }

  if (loading) return <div className="flex items-center justify-center h-[400px]"><div className="round animate-spin" /></div>;

  return (
    <div className="space-y-[24px]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[38px] font-bold">Officers</h1>
          <p className="text-var(--muted) text-[14px]">Manage your organization&apos;s role hierarchy.</p>
        </div>
        <Button onClick={() => setOpen(true)} variant="default">
          <Icon name="plus" size={18} /> Add role
        </Button>
      </div>

      <div className="card flush">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b-1px border-var(--line)">
              <th className="pb-[12px] text-var(--muted) text-[12px] font-semibold">Role</th>
              <th className="pb-[12px] text-var(--muted) text-[12px] font-semibold">Precedence</th>
              <th className="pb-[12px] text-var(--muted) text-[12px] font-semibold">Officer</th>
              <th className="pb-[12px] text-var(--muted) text-[12px] font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {roles.map((r) => (
              <tr key={r.id} className="border-b-1px border-var(--line)">
                <td className="py-[16px] text-[14px] font-semibold">{r.role_title}</td>
                <td className="py-[16px] text-[14px] text-var(--muted)">{r.precedence}</td>
                <td className="py-[16px] text-[14px]">
                  <span className={`badge ${r.is_officer ? "going" : "pending"}`}>
                    {r.is_officer ? "Yes" : "No"}
                  </span>
                </td>
                <td className="py-[16px] text-right">
                  <Button variant="outline" size="small" onClick={() => removeRole(r.id)}>
                    Remove
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ModalPlaceholder open={open} onClose={() => setOpen(false)}>
        <form>
          <h1 className="text-[32px] font-bold mb-[4px]">Add role</h1>
          <p className="text-var(--muted) text-[14px] mb-[24px]">Add a new officer role to your organization.</p>
          <Field label="Role title" name="role_title" defaultValue={newRole} required onChange={(e) => setNewRole((e.target as HTMLInputElement).value)} />
          <Field label="Precedence (lower = higher rank)" name="precedence" type="number" defaultValue={newPrecedence} required onChange={(e) => setNewPrecedence((e.target as HTMLInputElement).value)} />
          <div className="flex gap-[10px] mt-[24px]">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="default">Add role</Button>
          </div>
        </form>
      </ModalPlaceholder>
    </div>
  );
}

function ModalPlaceholder({ open, onClose, children }: { open: boolean; onClose: () => void; children: React.ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center" onClick={onClose}>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-[16px]" onClick={(e) => e.stopPropagation()}>
        <div className="bg-var(--surface) border-1px border-var(--line) rounded-[28px] p-[48px_52px_44px] max-w-[550px] w-full shadow-[0_30px_80px_rgba(0,0,0,0.25)]" onClick={(e) => e.stopPropagation()}>
          <button onClick={onClose} className="absolute right-[24px] top-[24px] w-[40px] h-[40px] rounded-full bg-var(--surface) border border-var(--line) flex items-center justify-center hover:bg-var(--green) hover:text-white transition-colors" aria-label="Close">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6L6 18M6 6l12 12" /></svg>
          </button>
          {children}
        </div>
      </div>
    </div>
  );
}

function removeRole(id: number) {
  if (confirm("Remove this role?")) {
    // Placeholder
    console.log("Remove role", id);
  }
}
