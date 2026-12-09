"use client";

import { useActionState, useEffect, useState } from "react";
import { createAnnouncement, deleteAnnouncementAction } from "@/actions/admin";
import { Icon } from "@/components/icons/Icon";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { TextareaField } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";

interface Announcement {
  id: number;
  org_id: number;
  title: string;
  body: string | null;
  kind: "update" | "recruitment";
  closes_on: string | null;
  created_at: string;
  org_name?: string;
  org_color?: string;
}

export default function AdminAnnouncements() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    title: "",
    body: "",
    kind: "update" as "update" | "recruitment",
    closesOn: "",
  });

  const [createState, createAction] = useActionState(
    createAnnouncement,
    { error: null },
  );
  const [deleteState, deleteAction] = useActionState(
    deleteAnnouncementAction,
    { error: null },
  );

  useEffect(() => {
    loadAnnouncements();
  }, []);

  async function loadAnnouncements() {
    const res = await fetch("/api/admin/announcements");
    if (!res.ok) return;
    const data = (await res.json()) as Announcement[];
    setAnnouncements(data);
    setLoading(false);
  }

  function openCreate() {
    setForm({ title: "", body: "", kind: "update", closesOn: "" });
    setOpen(true);
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this announcement?")) return;
    const fd = new FormData();
    fd.append("id", String(id));
    await deleteAction(fd);
    loadAnnouncements();
  }

  if (loading) return <div className="flex items-center justify-center h-[400px]"><div className="round animate-spin" /></div>;

  return (
    <div className="space-y-[24px]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[38px] font-bold">Announcements</h1>
          <p className="text-var(--muted) text-[14px]">Manage your organization&apos;s announcements.</p>
        </div>
        <Button onClick={openCreate} variant="default">
          <Icon name="plus" size={18} /> Create announcement
        </Button>
      </div>

      {createState.error && (
        <div className="bg-[#fbe6e1] text-[#a33a28] rounded-[10px] px-[14px] py-[10px] text-[13px] show">{createState.error}</div>
      )}

      <div className="card flush">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b-1px border-var(--line)">
              <th className="pb-[12px] text-var(--muted) text-[12px] font-semibold">Title</th>
              <th className="pb-[12px] text-var(--muted) text-[12px] font-semibold">Kind</th>
              <th className="pb-[12px] text-var(--muted) text-[12px] font-semibold">Created</th>
              <th className="pb-[12px] text-var(--muted) text-[12px] font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {announcements.length === 0 && (
              <tr>
                <td colSpan={4} className="py-[24px] text-center text-var(--muted)">No announcements.</td>
              </tr>
            )}
            {announcements.map((a) => (
              <tr key={a.id} className="border-b-1px border-var(--line)">
                <td className="py-[16px] text-[14px]">
                  <div className="flex items-center gap-[10px]">
                    <span className={`badge c-${a.org_color || "teal"} shrink-0`}>{a.kind}</span>
                    <div className="text-[14px] font-semibold">{a.title}</div>
                  </div>
                </td>
                <td className="py-[16px] text-[14px] text-var(--muted)">
                  {a.kind === "update" ? "Update" : "Recruitment"}
                  {a.closes_on && <span className="ml-[4px] text-[11px]">· closes {a.closes_on}</span>}
                </td>
                <td className="py-[16px] text-[14px] text-var(--muted)">{a.created_at}</td>
                <td className="py-[16px] text-right">
                  <button
                    onClick={() => handleDelete(a.id)}
                    className="text-[#a33a28] text-sm hover:underline"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={open} onClose={() => setOpen(false)}>
        <form action={createAction}>
          <h1 className="text-[32px] font-bold mb-[4px]">Create announcement</h1>
          <p className="text-var(--muted) text-[14px] mb-[24px]">Post a new announcement to your organization&apos;s members.</p>
          <Field label="Title" name="title" defaultValue={form.title} required />
          <TextareaField label="Body" name="body" defaultValue={form.body} rows={4} required />
          <Field label="Kind" name="kind" as="select" defaultValue={form.kind}>
            <option value="update">Update (notifies members)</option>
            <option value="recruitment">Recruitment (public)</option>
          </Field>
          <Field label="Closes on (recruitment only)" name="closesOn" type="date" defaultValue={form.closesOn} />
          <div className="flex gap-[10px] mt-[24px]">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="default">Post announcement</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
