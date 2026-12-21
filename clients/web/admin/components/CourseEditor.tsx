"use client";

import { useState } from "react";
import { api, slugify } from "@/lib/api";
import { readWeeks, writeWeeks, type Course } from "@/lib/content";
import {
  ChoiceField, EditorSheet, Field, FormSection, Notice, SelectField, Switch, TagsField, TextArea, TextField,
} from "@/components/ui";

const CATEGORIES = ["Delivery", "Technology", "Infrastructure", "Growth"];

/** Brand colours that work as the edge strip on course cards. */
const ACCENTS = [
  { value: "#F2A93B", label: "Amber" },
  { value: "#1C5E6E", label: "Teal" },
  { value: "#9FDEAF", label: "Mint" },
  { value: "#0F2A31", label: "Deep teal" },
];

export default function CourseEditor({
  course, courses, onSaved, onClose,
}: {
  course: Course | null;
  courses: Course[];
  onSaved: (message: string) => void;
  onClose: () => void;
}) {
  const [initial] = useState(() => ({
    title: course?.title ?? "",
    short_title: course?.short_title ?? "",
    slug: course?.slug ?? "",
    category: course?.category ?? "",
    tagline: course?.tagline ?? "",
    status: course?.status ?? ("closed" as Course["status"]),
    flagship: course?.flagship ?? false,
    skills: course?.skills ?? [],
    accent: course?.accent || "#1C5E6E",
    sort_order: String(course?.sort_order ?? courses.length),
    weeks: course ? readWeeks(course) : { offline: "", online: "" },
  }));
  const [form, setForm] = useState(initial);
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));

  const slug = course ? form.slug : slugify(form.title);
  const otherFlagship = courses.find((c) => c.flagship && c.id !== course?.id);
  const accents = ACCENTS.some((a) => a.value.toLowerCase() === form.accent.toLowerCase())
    ? ACCENTS
    : [{ value: form.accent, label: "Current" }, ...ACCENTS];
  const weeksChanged = form.weeks.offline !== initial.weeks.offline || form.weeks.online !== initial.weeks.online;

  async function save() {
    const { weeks, ...rest } = form;
    const body = {
      ...rest,
      slug,
      sort_order: Math.max(0, Number(form.sort_order) || 0),
      // Leave length text alone unless someone changed the numbers.
      ...(!course || weeksChanged ? writeWeeks(weeks) : {}),
    };
    await api(course ? `/courses/manage/courses/${course.id}/` : "/courses/manage/courses/", {
      method: course ? "PATCH" : "POST",
      body,
    });
    if (form.flagship && otherFlagship) {
      await api(`/courses/manage/courses/${otherFlagship.id}/`, { method: "PATCH", body: { flagship: false } });
    }
    onSaved(course ? "Course saved" : "Course created");
  }

  return (
    <EditorSheet
      title={course ? course.title : "New course"}
      intro={slug ? `Page address: /courses/${slug}` : undefined}
      saveLabel={course ? "Save course" : "Create course"}
      dirty={JSON.stringify(form) !== JSON.stringify(initial)}
      onSave={save}
      onClose={onClose}
    >
      {(errors) => (
        <>
          {!course && (
            <div className="mb-5">
              <Notice tone="attention" title="A new course needs page content">
                It can be listed on the Courses page, but its own page won&apos;t open until a developer adds the
                syllabus and details. Keep it hidden until then.
              </Notice>
            </div>
          )}
          <FormSection title="Name">
            <TextField label="Course title" required maxLength={200} value={form.title} onChange={(title) => set({ title })} error={errors.title ?? errors.slug} />
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField label="Short name" maxLength={80} value={form.short_title} onChange={(short_title) => set({ short_title })} help="Used in the course menu, where space is tight." error={errors.short_title} />
              <SelectField label="Category" value={form.category} onChange={(category) => set({ category })} options={CATEGORIES} help="Shown above the title on the course card." error={errors.category} />
            </div>
          </FormSection>

          <FormSection title="On the website">
            <ChoiceField
              label="Visibility"
              value={form.status}
              onChange={(status) => set({ status })}
              options={[
                { value: "open", label: "Open for enrolment", help: "Listed with an Apply button, and has its own page." },
                { value: "soon", label: "Coming soon", help: "Listed on the Courses page without an Apply button." },
                { value: "closed", label: "Hidden", help: "Not on the website. Its batches are kept." },
              ]}
            />
            <Switch
              label="Flagship course"
              checked={form.flagship}
              onChange={(flagship) => set({ flagship })}
              help={
                form.flagship && otherFlagship
                  ? `Saving will replace ${otherFlagship.title} as the flagship.`
                  : "Shown first and largest on the Courses page. Only one course can be the flagship."
              }
            />
            <TextField label="Position in the list" type="number" min={0} className="max-w-[200px]" value={form.sort_order} onChange={(sort_order) => set({ sort_order })} help="Lower numbers come first." error={errors.sort_order} />
          </FormSection>

          <FormSection title="Course card" intro="What people read on the Courses page.">
            <TextArea label="Summary" rows={2} value={form.tagline} onChange={(tagline) => set({ tagline })} count={{ value: form.tagline.length, max: 160 }} error={errors.tagline} />
            <div>
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField label="Weeks offline" type="number" min={1} max={104} optional value={form.weeks.offline} onChange={(offline) => set({ weeks: { ...form.weeks, offline } })} error={errors.duration} />
                <TextField label="Weeks online" type="number" min={1} max={104} optional value={form.weeks.online} onChange={(online) => set({ weeks: { ...form.weeks, online } })} />
              </div>
              <p className="mt-1.5 text-small text-muted">
                {writeWeeks(form.weeks).duration
                  ? `Shown as “${weeksChanged || !course ? writeWeeks(form.weeks).duration : course.duration}”. Leave one empty if the course isn't taught that way.`
                  : "Fill in the ways this course is taught."}
              </p>
            </div>
            <TagsField label="Skills" value={form.skills} onChange={(skills) => set({ skills })} placeholder="Type a skill, press Enter" help="Three to eight works best." error={errors.skills} />
            <Field label="Card colour">
              {({ id }) => (
                <div id={id} role="radiogroup" aria-label="Card colour" className="flex flex-wrap gap-2">
                  {accents.map((accent) => {
                    const on = accent.value.toLowerCase() === form.accent.toLowerCase();
                    return (
                      <button
                        key={accent.value}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        onClick={() => set({ accent: accent.value })}
                        className={`flex min-h-10 items-center gap-2 rounded-control border px-3 ${on ? "border-action bg-mist font-semibold ring-1 ring-action" : "border-line-strong hover:bg-canvas"}`}
                      >
                        <span aria-hidden="true" className="leaf h-4 w-4" style={{ background: accent.value }} />
                        {accent.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </Field>
          </FormSection>
        </>
      )}
    </EditorSheet>
  );
}
