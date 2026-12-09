"use client";

import { useActionState, useEffect, useState } from "react";
import { createEvent, updateEvent, deleteEvent } from "@/actions/admin";
import { getOrgQuestions, saveOrgQuestions } from "@/actions/admin";
import { Icon } from "@/components/icons/Icon";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { TextareaField } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";

interface EventRow {
  id: number;
  title: string;
  event_date: string;
  event_time: string | null;
  location: string;
  description: string | null;
  status: "draft" | "published";
  capacity: number | null;
  org_name: string;
  org_color: string;
}

export default function AdminEvents() {
  const [events, setEvents] = useState<EventRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState({
    title: "",
    eventDate: "",
    eventTime: "",
    location: "",
    description: "",
    status: "draft" as "draft" | "published",
    capacity: "",
  });

  const [createState, createAction] = useActionState(
    createEvent,
    { error: null },
  );
  const [updateState, updateAction] = useActionState(
    updateEvent,
    { error: null },
  );

  useEffect(() => {
    loadEvents();
  }, []);

  async function loadEvents() {
    const res = await fetch("/api/admin/events");
    const data = (await res.json()) as EventRow[];
    setEvents(data);
    setLoading(false);
  }

  function openCreate() {
    setEditId(null);
    setForm({ title: "", eventDate: "", eventTime: "", location: "", description: "", status: "draft", capacity: "" });
    setOpen(true);
  }

  function openEdit(e: EventRow) {
    setEditId(e.id);
    setForm({
      title: e.title,
      eventDate: e.event_date,
      eventTime: e.event_time || "",
      location: e.location,
      description: e.description || "",
      status: e.status,
      capacity: String(e.capacity || ""),
    });
    setOpen(true);
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this event?")) return;
    const fd = new FormData();
    fd.append("eventId", String(id));
    await deleteEvent(null, fd);
    loadEvents();
  }

  if (loading) return <div className="flex items-center justify-center h-[400px]"><div className="round animate-spin" /></div>;

  return (
    <div className="space-y-[24px]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[38px] font-bold">Events</h1>
          <p className="text-var(--muted) text-[14px]">Manage your organization&apos;s events.</p>
        </div>
        <Button onClick={openCreate} variant="default">
          <Icon name="plus" size={18} /> Create event
        </Button>
      </div>

      {createState.error && (
        <div className="bg-[#fbe6e1] text-[#a33a28] rounded-[10px] px-[14px] py-[10px] text-[13px] show">{createState.error}</div>
      )}

      <div className="space-y-[16px]">
        {events.length === 0 && (
          <div className="empty-card">
            <h3 className="text-[24px] font-bold">No events</h3>
            <p className="text-var(--muted) text-[14px]">Create your first event.</p>
          </div>
        )}
        {events.map((e) => (
          <div key={e.id} className="card flush">
            <div className="p-[24px]">
              <div className="flex items-start justify-between gap-[16px] mb-[12px]">
                <div>
                  <h3 className="text-[20px] font-bold">{e.title}</h3>
                  <Badge variant={e.status === "published" ? "going" : "pending"}>
                    {e.status}
                  </Badge>
                </div>
                <div className="flex items-center gap-[10px]">
                  <Button onClick={() => openEdit(e)} variant="outline" size="small">
                    Edit
                  </Button>
                  <button
                    onClick={() => handleDelete(e.id)}
                    className="text-var(--muted) hover:text-[#a33a28] text-sm underline"
                  >
                    Delete
                  </button>
                </div>
              </div>
              <p className="text-[14px] text-var(--muted) mb-[10px]">{e.description}</p>
              <div className="flex items-center gap-[16px] text-[13px] text-var(--muted)">
                <span><Icon name="calendar" size={14} className="mr-[4px]" /> {e.event_date}</span>
                {e.event_time && (<span><Icon name="clock" size={14} className="mr-[4px]" /> {e.event_time}</span>)}
                <span><Icon name="building" size={14} className="mr-[4px]" /> {e.location}</span>
                {e.capacity != null && (<span>Capacity: {e.capacity}</span>)}
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)}>
        <form action={editId ? updateAction : createAction}>
          <input type="hidden" name="eventId" value={String(editId || 0)} />
          <h1 className="text-[32px] font-bold mb-[4px]">{editId ? "Edit event" : "Create event"}</h1>
          <p className="text-var(--muted) text-[14px] mb-[24px]">{editId ? "Update an existing event." : "Create a new event for your organization."}</p>
          <Field label="Title" name="title" defaultValue={form.title} required />
          <Field label="Date" name="eventDate" type="date" defaultValue={form.eventDate} required />
          <Field label="Time" name="eventTime" type="time" defaultValue={form.eventTime} />
          <Field label="Location" name="location" defaultValue={form.location} />
          <TextareaField label="Description" name="description" defaultValue={form.description} rows={3} />
          <Field
            label="Status"
            name="status"
            as="select"
            defaultValue={form.status}
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </Field>
          <Field label="Capacity (leave blank for unlimited)" name="capacity" type="number" defaultValue={form.capacity} />
          <div className="flex gap-[10px] mt-[24px]">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="default">
              {editId ? "Update event" : "Create event"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
