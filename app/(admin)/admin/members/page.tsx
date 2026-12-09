"use client";

import { useActionState, useEffect, useState } from "react";
import { inviteMemberAction, changeMemberRoleAction, removeMemberAction } from "@/actions/admin";
import { Icon } from "@/components/icons/Icon";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";

interface MemberRow {
  user_id: number;
  full_name: string;
  email: string;
  avatar: string | null;
  role_title: string;
  joined_at: string;
  is_officer: boolean;
  precedence: number;
}

export default function AdminMembers() {
  const [members, setMembers] = useState<MemberRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [roleOpen, setRoleOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<MemberRow | null>(null);

  const [inviteState, inviteAction, invitePending] = useActionState(
    inviteMemberAction,
    { error: null },
  );
  const [roleState, roleAction, rolePending] = useActionState(
    changeMemberRoleAction,
    { error: null },
  );
  const [removeState, removeAction, removePending] = useActionState(
    removeMemberAction,
    { error: null },
  );

  useEffect(() => {
    loadMembers();
  }, []);

  async function loadMembers() {
    const res = await fetch("/api/admin/members");
    if (!res.ok) return;
    const data = (await res.json()) as MemberRow[];
    setMembers(data);
    setLoading(false);
  }

  async function handleRemove(userId: number) {
    if (!confirm("Remove this member?")) return;
    const fd = new FormData();
    fd.append("userId", String(userId));
    await removeAction(fd);
    loadMembers();
  }

  function openRole(m: MemberRow) {
    setSelectedMember(m);
    setRoleOpen(true);
  }

  if (loading) return <div className="flex items-center justify-center h-[400px]"><div className="round animate-spin" /></div>;

  return (
    <div className="space-y-[24px]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[38px] font-bold">Members</h1>
          <p className="text-var(--muted) text-[14px]">Manage your organization&apos;s members.</p>
        </div>
        <Button onClick={() => setInviteOpen(true)} variant="default">
          <Icon name="userplus" size={18} /> Invite member
        </Button>
      </div>

      {inviteState.error && (
        <div className="bg-[#fbe6e1] text-[#a33a28] rounded-[10px] px-[14px] py-[10px] text-[13px] show">{inviteState.error}</div>
      )}
      {roleState.error && (
        <div className="bg-[#fbe6e1] text-[#a33a28] rounded-[10px] px-[14px] py-[10px] text-[13px] show">{roleState.error}</div>
      )}
      {removeState.error && (
        <div className="bg-[#fbe6e1] text-[#a33a28] rounded-[10px] px-[14px] py-[10px] text-[13px] show">{removeState.error}</div>
      )}

      <div className="card flush">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b-1px border-var(--line)">
              <th className="pb-[12px] text-var(--muted) text-[12px] font-semibold">Name</th>
              <th className="pb-[12px] text-var(--muted) text-[12px] font-semibold">Email</th>
              <th className="pb-[12px] text-var(--muted) text-[12px] font-semibold">Role</th>
              <th className="pb-[12px] text-var(--muted) text-[12px] font-semibold">Joined</th>
              <th className="pb-[12px] text-var(--muted) text-[12px] font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {members.map((m) => (
              <tr key={m.user_id} className="border-b-1px border-var(--line)">
                <td className="py-[16px] text-[14px]">
                  <div className="flex items-center gap-[10px]">
                    <div className="w-[36px] h-[36px] rounded-full bg-var(--tan) text-var(--green) font-bold text-[14px] grid place-items-center">
                      {m.full_name.trim().split(/\s+/).slice(0, 2).map((w: string) => w[0]).join("").toUpperCase()}
                    </div>
                    <div className="text-[14px] font-semibold">{m.full_name}</div>
                  </div>
                </td>
                <td className="py-[16px] text-[14px] text-var(--muted)">{m.email}</td>
                <td className="py-[16px] text-[14px]">
                  <span className={`badge ${m.is_officer ? "going" : "pending"}`}>{m.role_title}</span>
                </td>
                <td className="py-[16px] text-[14px] text-var(--muted)">{m.joined_at}</td>
                <td className="py-[16px] text-right">
                  <Button variant="outline" size="small" onClick={() => openRole(m)}>
                    Change role
                  </Button>
                  <button
                    onClick={() => handleRemove(m.user_id)}
                    className="text-[#a33a28] text-sm hover:underline"
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={inviteOpen} onClose={() => setInviteOpen(false)}>
        <form action={inviteAction}>
          <h1 className="text-[32px] font-bold mb-[4px]">Invite member</h1>
          <p className="text-var(--muted) text-[14px] mb-[24px]">Invite someone to join your organization.</p>
          <Field label="Email address" name="email" type="email" required />
          <Field label="Role" name="role_title" as="select">
            <option value="Member">Member</option>
            <option value="Officer">Officer</option>
          </Field>
          <div className="flex gap-[10px] mt-[24px]">
            <Button type="button" variant="outline" onClick={() => setInviteOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="default" disabled={invitePending}>
              {invitePending ? "Inviting…" : "Invite"}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal open={roleOpen} onClose={() => setRoleOpen(false)}>
        <form action={roleAction}>
          <input type="hidden" name="userId" value={selectedMember?.user_id || ""} />
          <h1 className="text-[32px] font-bold mb-[4px]">Change role</h1>
          <p className="text-var(--muted) text-[14px] mb-[24px]">Update {selectedMember?.full_name}&apos;s role.</p>
          <Field label="Role" name="role_title" as="select" defaultValue={selectedMember?.role_title || "Member"}>
            <option value="Member">Member</option>
            <option value="Officer">Officer</option>
            <option value="President">President</option>
            <option value="Vice President">Vice President</option>
            <option value="Events Lead">Events Lead</option>
            <option value="Treasurer">Treasurer</option>
            <option value="Secretary">Secretary</option>
          </Field>
          <div className="flex gap-[10px] mt-[24px]">
            <Button type="button" variant="outline" onClick={() => setRoleOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="default" disabled={rolePending}>
              {rolePending ? "Updating…" : "Update role"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
