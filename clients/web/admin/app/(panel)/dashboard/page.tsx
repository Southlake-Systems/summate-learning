"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronRight } from "lucide-react";
import { api, firstError } from "@/lib/api";
import { findIssues, formatDay, formatTime, inDays, parseDay, today, type Batch, type Click, type Course, type Job } from "@/lib/content";
import BatchCalendar from "@/components/BatchCalendar";
import { ButtonLink, EmptyState, Loading, Notice, PageHeader, Panel } from "@/components/ui";

type Data = { courses: Course[]; batches: Batch[]; jobs: Job[]; clicks: Click[] };

export default function OverviewPage() {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      api<{ courses: Course[] }>("/courses/manage/courses/"),
      api<{ batches: Batch[] }>("/courses/manage/batches/"),
      api<{ jobs: Job[] }>("/careers/manage/jobs/"),
      api<{ clicks: Click[] }>("/courses/manage/clicks/"),
    ])
      .then(([c, b, j, k]) => setData({ courses: c.courses, batches: b.batches, jobs: j.jobs, clicks: k.clicks }))
      .catch((err) => setError(firstError(err)));
  }, []);

  if (error) return <Notice tone="danger" title="Couldn't load the overview">{error}</Notice>;
  if (!data) return <Loading />;

  const { courses, batches, jobs, clicks } = data;
  const open = batches.filter((b) => b.status === "open");
  const next = batches
    .filter((b) => b.status !== "closed" && parseDay(b.start_date) >= today())
    .sort((a, b) => a.start_date.localeCompare(b.start_date))[0];
  const issues = findIssues(courses, batches, jobs);
  const courseName = (slug: string) => courses.find((c) => c.slug === slug)?.title ?? slug;

  return (
    <div className="grid gap-6">
      <PageHeader
        title={
          open.length === 0 ? "No batches are taking applications"
          : open.length === 1 ? "1 batch is taking applications"
          : `${open.length} batches are taking applications`
        }
        intro={next ? `The next start is ${formatDay(next.start_date)}, ${inDays(parseDay(next.start_date))}.` : undefined}
        actions={<ButtonLink href="/courses">Manage batches</ButtonLink>}
      />

      <Panel title="Batch calendar">
        {batches.length ? (
          <BatchCalendar batches={batches} courses={courses} />
        ) : (
          <EmptyState title="No batches yet">Add a batch to a course and it will appear here.</EmptyState>
        )}
      </Panel>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Panel title="Needs attention">
          {issues.length ? (
            <ul className="mt-2 divide-y divide-line">
              {issues.map((issue) => (
                <li key={issue.id}>
                  <Link href={issue.href} className="flex items-center gap-3 px-5 py-3 hover:bg-canvas">
                    <span aria-hidden="true" className="leaf mt-0.5 h-2.5 w-2.5 shrink-0 self-start translate-y-1.5 bg-attention" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{issue.title}</span>
                      <span className="block text-small text-muted">{issue.detail}</span>
                    </span>
                    <ChevronRight size={18} aria-hidden="true" className="shrink-0 text-muted" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-5 pb-5 pt-1 text-body">Nothing to fix. Courses, batches and roles are up to date.</p>
          )}
        </Panel>

        <Panel title="Recent apply clicks">
          {clicks.length ? (
            <ul className="mt-2 divide-y divide-line">
              {clicks.slice(0, 6).map((click) => (
                <li key={click.id} className="flex items-baseline justify-between gap-4 px-5 py-2.5">
                  <span className="min-w-0 truncate font-medium">{courseName(click.course_slug)}</span>
                  <time dateTime={click.created_at} className="shrink-0 text-small text-muted">{formatTime(click.created_at)}</time>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-5 pb-5 pt-1 text-body">When someone presses Apply on the website, it is listed here.</p>
          )}
        </Panel>
      </div>
    </div>
  );
}
