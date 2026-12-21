"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";
import { api, firstError } from "@/lib/api";
import { BATCH_STATE, COURSE_STATE, formatDay, inDays, parseDay, type Batch, type Course } from "@/lib/content";
import BatchEditor from "@/components/BatchEditor";
import CourseEditor from "@/components/CourseEditor";
import { Button, EmptyState, Loading, Notice, PageHeader, Panel, StatusTag, useFeedback } from "@/components/ui";

type Editing =
  | { kind: "course"; course: Course | null }
  | { kind: "batch"; course: Course; batch: Batch | null };

function Courses() {
  const { toast } = useFeedback();
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [data, setData] = useState<{ courses: Course[]; batches: Batch[] } | null>(null);
  const [editing, setEditing] = useState<Editing | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const [c, b] = await Promise.all([
        api<{ courses: Course[] }>("/courses/manage/courses/"),
        api<{ batches: Batch[] }>("/courses/manage/batches/"),
      ]);
      setData({ courses: c.courses, batches: b.batches });
      setError("");
    } catch (err) {
      setError(firstError(err));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Links from the overview open the right editor.
  const batchParam = Number(params.get("batch"));
  const courseParam = Number(params.get("course"));
  useEffect(() => {
    if (!data || (!batchParam && !courseParam)) return;
    const batch = data.batches.find((b) => b.id === batchParam);
    const course = data.courses.find((c) => c.id === (batch?.course ?? courseParam));
    if (course) {
      const hasBatches = data.batches.some((b) => b.course === course.id);
      if (batch) setEditing({ kind: "batch", course, batch });
      // A course flagged for having no batch goes straight to adding one.
      else if (!hasBatches) setEditing({ kind: "batch", course, batch: null });
      else document.getElementById(`course-${course.id}`)?.scrollIntoView({ block: "center" });
    }
    router.replace(pathname, { scroll: false });
  }, [data, batchParam, courseParam, router, pathname]);

  function saved(message: string) {
    setEditing(null);
    toast(message);
    load();
  }

  if (!data) return error ? <Notice tone="danger" title="Couldn't load courses">{error}</Notice> : <Loading />;

  return (
    <div className="grid gap-6">
      <PageHeader
        title="Courses and batches"
        intro="A course is what you teach. A batch is one group starting on one date."
        actions={
          <Button variant="primary" onClick={() => setEditing({ kind: "course", course: null })}>
            <Plus size={18} aria-hidden="true" /> New course
          </Button>
        }
      />
      {error && <Notice tone="danger" title="Couldn't refresh the list">{error}</Notice>}
      {data.courses.length === 0 && (
        <Panel><EmptyState title="No courses yet">Create a course, then add its first batch.</EmptyState></Panel>
      )}

      {data.courses.map((course) => {
        const own = data.batches.filter((b) => b.course === course.id);
        const state = COURSE_STATE[course.status];
        return (
          <Panel key={course.id}>
            <div id={`course-${course.id}`} className="flex flex-wrap items-start justify-between gap-4 px-5 py-4">
              <div className="min-w-0">
                <h2 className="font-display text-section">{course.title}</h2>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-small text-body">
                  <StatusTag tone={state.tone}>{state.label}</StatusTag>
                  {course.flagship && <span className="font-semibold">Flagship</span>}
                  <span>{course.duration || "Length not set"}</span>
                </div>
              </div>
              <div className="flex gap-1">
                <Button small variant="quiet" onClick={() => setEditing({ kind: "course", course })}>Edit course</Button>
                <Button small onClick={() => setEditing({ kind: "batch", course, batch: null })}>Add batch</Button>
              </div>
            </div>
            {own.length > 0 ? (
              <ul className="divide-y divide-line border-t border-line">
                {own.map((batch) => (
                  <li key={batch.id} className="relative grid items-center gap-x-5 gap-y-1 px-5 py-3 hover:bg-canvas sm:grid-cols-[1.1fr_1.5fr_90px_180px]">
                    <div>
                      <button
                        type="button"
                        aria-label={`Edit ${batch.name}, ${course.title}`}
                        className="font-semibold text-action after:absolute after:inset-0 hover:underline"
                        onClick={() => setEditing({ kind: "batch", course, batch })}
                      >
                        {batch.name}
                      </button>
                      {batch.is_current && own.length > 1 && <span className="block text-small text-muted">Shown on the website</span>}
                    </div>
                    <span>
                      {formatDay(batch.start_date)}
                      <span className="ml-2 text-small text-muted">{inDays(parseDay(batch.start_date))}</span>
                    </span>
                    <span>{batch.seats_total} seats</span>
                    <span className="sm:justify-self-end"><StatusTag tone={BATCH_STATE[batch.status].tone}>{BATCH_STATE[batch.status].label}</StatusTag></span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="border-t border-line px-5 py-3 text-muted">
                {course.status === "open" ? "No batch yet, so people can't apply." : "No batches yet."}
              </p>
            )}
          </Panel>
        );
      })}

      {editing?.kind === "course" && (
        <CourseEditor course={editing.course} courses={data.courses} onSaved={saved} onClose={() => setEditing(null)} />
      )}
      {editing?.kind === "batch" && (
        <BatchEditor
          batch={editing.batch}
          course={editing.course}
          batches={data.batches.filter((b) => b.course === editing.course.id)}
          fallbackForm={data.batches.find((b) => b.apply_url)?.apply_url ?? ""}
          onSaved={saved}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}

export default function CoursesPage() {
  return <Suspense fallback={<Loading />}><Courses /></Suspense>;
}
