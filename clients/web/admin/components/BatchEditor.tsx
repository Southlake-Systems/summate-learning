"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import type { Batch, Course } from "@/lib/content";
import {
  Button, ChoiceField, EditorSheet, FormSection, SelectField, Switch, TextField, useFeedback,
} from "@/components/ui";

const MODES = ["Offline & online", "Offline", "Online"];

function nextName(batches: Batch[]) {
  const numbers = batches.map((b) => Number(b.name.match(/batch\s+(\d+)/i)?.[1] ?? 0));
  return `Batch ${Math.max(0, ...numbers) + 1}`;
}

export default function BatchEditor({
  batch, course, batches, fallbackForm, onSaved, onClose,
}: {
  batch: Batch | null;
  course: Course;
  /** Batches of this course only. */
  batches: Batch[];
  /** Application form used by other courses, offered to a course's first batch. */
  fallbackForm: string;
  onSaved: (message: string) => void;
  onClose: () => void;
}) {
  const { confirm } = useFeedback();
  const latest = [...batches].sort((a, b) => b.start_date.localeCompare(a.start_date))[0];
  const [initial] = useState(() => ({
    name: batch?.name ?? nextName(batches),
    start_date: batch?.start_date ?? "",
    end_date: batch?.end_date ?? "",
    mode: batch?.mode || latest?.mode || (MODES.includes(course.format) ? course.format : ""),
    seats_total: String(batch?.seats_total ?? latest?.seats_total ?? 30),
    status: batch?.status ?? ("closed" as Batch["status"]),
    apply_url: batch?.apply_url ?? latest?.apply_url ?? fallbackForm,
    waitlist_url: batch?.waitlist_url ?? latest?.waitlist_url ?? "",
    show_seats: batch?.show_seats ?? true,
    is_current: batch?.is_current ?? batches.length === 0,
  }));
  const [form, setForm] = useState(initial);
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));
  const main = batches.find((b) => b.is_current && b.id !== batch?.id);

  async function save() {
    const body = { ...form, course: course.id, end_date: form.end_date || null, seats_total: Number(form.seats_total) };
    await api(batch ? `/courses/manage/batches/${batch.id}/` : "/courses/manage/batches/", {
      method: batch ? "PATCH" : "POST",
      body,
    });
    onSaved(batch ? "Batch saved" : "Batch created");
  }

  async function remove() {
    if (!batch) return;
    const ok = await confirm({
      title: `Delete ${batch.name}?`,
      body: `This removes it from ${course.title} for good. To stop applications but keep the record, set it to Closed instead.`,
      confirm: "Delete batch",
      danger: true,
    });
    if (!ok) return;
    await api(`/courses/manage/batches/${batch.id}/`, { method: "DELETE" });
    onSaved("Batch deleted");
  }

  return (
    <EditorSheet
      title={batch ? batch.name : "New batch"}
      intro={course.title}
      saveLabel={batch ? "Save batch" : "Create batch"}
      dirty={JSON.stringify(form) !== JSON.stringify(initial)}
      onSave={save}
      onClose={onClose}
      extra={batch && <Button variant="danger-quiet" onClick={remove}>Delete batch</Button>}
    >
      {(errors) => (
        <>
          <FormSection title="Dates and seats">
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField label="Batch name" required maxLength={120} value={form.name} onChange={(name) => set({ name })} error={errors.name} />
              <SelectField label="Taught" value={form.mode} onChange={(mode) => set({ mode })} options={MODES} help="For your team. Not shown on the website." error={errors.mode} />
              <TextField label="Start date" type="date" required value={form.start_date} onChange={(start_date) => set({ start_date })} error={errors.start_date} />
              <TextField label="End date" type="date" optional min={form.start_date} value={form.end_date} onChange={(end_date) => set({ end_date })} help="Used on the batch calendar. Worked out from the course length if empty." error={errors.end_date} />
              <TextField label="Seats" type="number" required min={1} max={1000} value={form.seats_total} onChange={(seats_total) => set({ seats_total })} error={errors.seats_total} />
            </div>
            <Switch label="Show the seat count" checked={form.show_seats} onChange={(show_seats) => set({ show_seats })} help={form.show_seats ? `The course page says “${form.seats_total || 0} seats per batch”.` : "The course page says “Limited seats”."} />
          </FormSection>

          <FormSection title="Applications">
            <ChoiceField
              label="Status"
              value={form.status}
              onChange={(status) => set({ status })}
              options={[
                { value: "open", label: "Taking applications", help: "Apply buttons open the application form." },
                ...(initial.status === "waitlist" ? [{ value: "waitlist" as const, label: "Waitlist" }] : []),
                { value: "full", label: "Full", help: "Every seat is taken." },
                { value: "closed", label: "Closed", help: "Not taking applications yet, or finished." },
              ]}
            />
            <TextField label="Application form link" type="url" inputMode="url" required={form.status === "open"} optional={form.status !== "open"} placeholder="https://" value={form.apply_url} onChange={(apply_url) => set({ apply_url })} error={errors.apply_url} />
            <TextField label="Waitlist form link" type="url" inputMode="url" optional placeholder="https://" value={form.waitlist_url} onChange={(waitlist_url) => set({ waitlist_url })} help="Where Apply buttons go when the batch is full or closed. If empty, they go to the course page." error={errors.waitlist_url} />
          </FormSection>

          <FormSection title="On the website">
            <Switch
              label="Show this batch on the website"
              checked={form.is_current}
              // The API needs one shown batch; switch by turning on another.
              disabled={initial.is_current}
              onChange={(is_current) => set({ is_current })}
              help={
                initial.is_current
                  ? "This is the batch people see and apply for. To change it, turn this on for another batch."
                  : main
                    ? `Replaces ${main.name} as the batch people see and apply for.`
                    : "Its start date, seats and Apply link are used for this course."
              }
            />
          </FormSection>
        </>
      )}
    </EditorSheet>
  );
}
