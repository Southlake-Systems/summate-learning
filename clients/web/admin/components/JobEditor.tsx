"use client";

import { useState } from "react";
import { api, slugify } from "@/lib/api";
import { addDays, dayString, endOfDay, momentToDay, today, type Job } from "@/lib/content";
import {
  Button, ChoiceField, cleanLines, EditorSheet, FormSection, LinesField, SelectField, TagsField, TextArea, TextField, useFeedback,
} from "@/components/ui";

/** Same names as the areas on the public careers page (site/lib/pageContent.ts). */
const AREAS = [
  "Faculty & Mentors", "Student Counsellors", "Content & Media", "Marketing & Growth",
  "Technology & Product", "Operations", "Campus Ambassadors",
];
const EMPLOYMENT = ["Full-time", "Full-time, work from office", "Part-time", "Contract", "Internship"];
const JOINING = ["Immediately", "Within 15 days", "Within one month", "Within two months"];

export default function JobEditor({
  job, onSaved, onClose,
}: { job: Job | null; onSaved: (message: string) => void; onClose: () => void }) {
  const { confirm } = useFeedback();
  const [initial] = useState(() => ({
    title: job?.title ?? "",
    area: job?.area ?? "",
    summary: job?.summary ?? "",
    status: job?.status ?? ("closed" as Job["status"]),
    location: job?.location ?? "Kochi, Kerala",
    remote: job?.remote ?? false,
    employment: job?.employment ?? "Full-time",
    joining: job?.joining ?? "Within one month",
    closes: job ? momentToDay(job.expires_at) : dayString(addDays(today(), 60)),
    responsibilities: job?.responsibilities ?? [],
    looking_for: job?.looking_for ?? [],
    nice_to_have: job?.nice_to_have ?? [],
    competencies: job?.competencies ?? [],
  }));
  const [form, setForm] = useState(initial);
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));
  const slug = job?.slug ?? slugify(form.title);

  async function save() {
    const { closes, ...rest } = form;
    await api(job ? `/careers/manage/jobs/${job.id}/` : "/careers/manage/jobs/", {
      method: job ? "PATCH" : "POST",
      body: {
        ...rest,
        slug,
        // Only send the date when it changed, so an exact time set elsewhere survives.
        ...(!job || closes !== initial.closes ? { expires_at: endOfDay(closes) } : {}),
        ...(!job || form.title !== initial.title ? { subject: `Application – ${form.title}` } : {}),
        responsibilities: cleanLines(form.responsibilities),
        looking_for: cleanLines(form.looking_for),
        nice_to_have: cleanLines(form.nice_to_have),
      },
    });
    onSaved(job ? "Role saved" : "Role created");
  }

  async function remove() {
    if (!job) return;
    const ok = await confirm({
      title: `Delete ${job.title}?`,
      body: "This removes the role for good. To take it off the website but keep the text for next time, close it instead.",
      confirm: "Delete role",
      danger: true,
    });
    if (!ok) return;
    await api(`/careers/manage/jobs/${job.id}/`, { method: "DELETE" });
    onSaved("Role deleted");
  }

  return (
    <EditorSheet
      title={job ? job.title : "New role"}
      intro={slug ? `Page address: /careers/${slug}` : undefined}
      saveLabel={job ? "Save role" : "Create role"}
      dirty={JSON.stringify(form) !== JSON.stringify(initial)}
      onSave={save}
      onClose={onClose}
      extra={job && <Button variant="danger-quiet" onClick={remove}>Delete role</Button>}
    >
      {(errors) => (
        <>
          <FormSection title="Role">
            <TextField label="Job title" required maxLength={200} value={form.title} onChange={(title) => set({ title })} help="The job name only. Leave out location, dates and salary." error={errors.title ?? errors.slug} />
            <SelectField label="Team" value={form.area} onChange={(area) => set({ area })} options={AREAS} error={errors.area} />
            <TextArea label="Summary" required value={form.summary} onChange={(summary) => set({ summary })} help="Two sentences on what this person will do." error={errors.summary} />
          </FormSection>

          <FormSection title="On the website">
            <ChoiceField
              label="Status"
              value={form.status}
              onChange={(status) => set({ status })}
              options={[
                { value: "open", label: "Open", help: "Listed on the careers page until the closing date." },
                { value: "closed", label: "Closed", help: "Not on the website. The text is kept." },
              ]}
            />
            <TextField label="Last day to apply" type="date" optional className="max-w-[240px]" value={form.closes} onChange={(closes) => set({ closes })} help="The role leaves the website after this day." error={errors.expires_at} />
          </FormSection>

          <FormSection title="Working arrangement">
            <TextField label="Location" maxLength={160} value={form.location} onChange={(location) => set({ location })} error={errors.location} />
            <ChoiceField
              label="Where the work happens"
              value={form.remote ? "remote" : "place"}
              onChange={(where) => set({ remote: where === "remote" })}
              options={[
                { value: "place", label: "Office or hybrid", help: "Includes roles that start remote and become hybrid." },
                { value: "remote", label: "Always remote", help: "Google lists it as a work-from-home job. Use only if it stays fully remote." },
              ]}
            />
            <div className="grid gap-5 sm:grid-cols-2">
              <SelectField label="Employment" value={form.employment} onChange={(employment) => set({ employment })} options={EMPLOYMENT} error={errors.employment} />
              <SelectField label="Joining" value={form.joining} onChange={(joining) => set({ joining })} options={JOINING} error={errors.joining} />
            </div>
          </FormSection>

          <FormSection title="Details" intro="Paste a list straight from a document. Each line becomes one bullet.">
            <LinesField label="What they'll do" rows={6} value={form.responsibilities} onChange={(responsibilities) => set({ responsibilities })} error={errors.responsibilities} />
            <LinesField label="What you're looking for" rows={6} value={form.looking_for} onChange={(looking_for) => set({ looking_for })} error={errors.looking_for} />
            <LinesField label="Nice to have" optional rows={3} value={form.nice_to_have} onChange={(nice_to_have) => set({ nice_to_have })} error={errors.nice_to_have} />
            <TagsField label="Key skills" optional value={form.competencies} onChange={(competencies) => set({ competencies })} placeholder="Type a skill, press Enter" error={errors.competencies} />
          </FormSection>
        </>
      )}
    </EditorSheet>
  );
}
