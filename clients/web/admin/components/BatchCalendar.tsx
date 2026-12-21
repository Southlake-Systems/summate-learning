"use client";

import Link from "next/link";
import { addDays, BATCH_STATE, formatDay, parseDay, readWeeks, today, type Batch, type Course } from "@/lib/content";
import { StatusTag } from "@/components/ui";

const TONE = {
  live: "bg-live",
  attention: "bg-attention",
  off: "bg-off",
};

function span(batch: Batch, course?: Course) {
  const start = parseDay(batch.start_date);
  if (batch.end_date) return { start, first: parseDay(batch.end_date), last: parseDay(batch.end_date), known: true };
  const weeks = course ? readWeeks(course) : { offline: "", online: "" };
  const lengths = [Number(weeks.offline), Number(weeks.online)].filter(Boolean).sort((a, b) => a - b);
  if (!lengths.length) return { start, first: addDays(start, 28), last: addDays(start, 28), known: false };
  return { start, first: addDays(start, lengths[0] * 7), last: addDays(start, lengths[lengths.length - 1] * 7), known: true };
}

/** Every batch against the months, so overlaps and gaps are visible without reading dates. */
export default function BatchCalendar({ batches, courses }: { batches: Batch[]; courses: Course[] }) {
  const now = today();
  const rows = batches
    .map((batch) => {
      const course = courses.find((c) => c.id === batch.course);
      return { batch, course, ...span(batch, course) };
    })
    .filter((row) => row.last >= now)
    .sort((a, b) => a.start.getTime() - b.start.getTime() || b.last.getTime() - a.last.getTime());
  if (!rows.length) return null;

  const earliest = Math.min(now.getTime(), ...rows.map((r) => r.start.getTime()));
  const latest = Math.max(now.getTime(), ...rows.map((r) => r.last.getTime()));
  const from = new Date(new Date(earliest).getFullYear(), new Date(earliest).getMonth(), 1);
  const to = new Date(new Date(latest).getFullYear(), new Date(latest).getMonth() + 1, 1);
  const total = to.getTime() - from.getTime();
  const at = (date: Date) => ((date.getTime() - from.getTime()) / total) * 100;

  const months: Date[] = [];
  for (let m = from; m < to; m = new Date(m.getFullYear(), m.getMonth() + 1, 1)) months.push(m);
  const todayAt = at(now);
  const extended = rows.some((r) => r.last > r.first);

  return (
    <div className="px-5 pb-5 pt-4">
      <div className="relative">
        <div aria-hidden="true" className="relative ml-0 h-7 md:ml-44">
          {months.map((month, i) => (
            <span
              key={month.toISOString()}
              className={`absolute top-0 border-l border-line pl-1.5 text-small text-muted ${i % 2 ? "hidden sm:block" : ""}`}
              style={{ left: `${at(month)}%` }}
            >
              {month.toLocaleDateString("en-IN", { month: "short" })}
              {(i === 0 || month.getMonth() === 0) && (
                <span className="hidden lg:inline"> {month.getFullYear()}</span>
              )}
            </span>
          ))}
        </div>

        <div aria-hidden="true" className="absolute bottom-0 left-0 right-0 top-7 md:left-44">
          {months.map((month) => (
            <span key={month.toISOString()} className="absolute inset-y-0 border-l border-line" style={{ left: `${at(month)}%` }} />
          ))}
          <span className="absolute inset-y-0 z-10 border-l-2 border-ink" style={{ left: `${todayAt}%` }}>
            <span className={`absolute bottom-0 rounded-sm bg-ink px-1.5 text-[12px] font-semibold leading-5 text-white ${todayAt > 85 ? "right-0" : "left-0"}`}>
              Today
            </span>
          </span>
        </div>

        <ul className="relative pb-7">
          {rows.map(({ batch, course, start, first, last, known }) => {
            const state = BATCH_STATE[batch.status];
            const left = at(start);
            const width = at(last) - left;
            const solid = ((first.getTime() - start.getTime()) / (last.getTime() - start.getTime())) * 100;
            return (
              <li key={batch.id} className="py-1.5">
                <Link
                  href={`/courses?batch=${batch.id}`}
                  className="group block rounded-control md:flex md:items-center"
                  aria-label={`${course?.title ?? batch.course_title}, ${batch.name}, ${state.label}, starts ${formatDay(batch.start_date)}${known ? `, ends ${formatDay(last)}` : ", length not set"}`}
                >
                  <span className="relative z-20 block w-fit bg-surface pr-3 md:w-44 md:shrink-0">
                    <span className="block truncate font-semibold group-hover:underline">
                      {(course?.short_title || course?.title || batch.course_title).replace(/\s*\(.*\)$/, "")}
                    </span>
                    <span className="block text-small text-muted">{batch.name}</span>
                  </span>
                  <span className="relative mt-1 block h-9 flex-1 md:mt-0">
                    <span
                      className={`absolute inset-y-0 overflow-hidden rounded-[18px_18px_18px_0] ${TONE[state.tone]}`}
                      style={{ left: `${left}%`, width: `${width}%` }}
                    >
                      {last > first && <span className="bar-extension absolute inset-y-0 right-0" style={{ left: `${solid}%` }} />}
                      <span className="absolute inset-y-0 left-3 flex items-center whitespace-nowrap text-small font-semibold text-ink">
                        {start.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                      </span>
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-small text-muted">
        {[...new Set(rows.map((r) => r.batch.status))].map((status) => (
          <StatusTag key={status} tone={BATCH_STATE[status].tone}>{BATCH_STATE[status].label}</StatusTag>
        ))}
        {extended && (
          <span className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="relative h-3 w-7 overflow-hidden rounded-sm bg-off">
              <span className="bar-extension absolute inset-0" />
            </span>
            Longer format still running, usually online
          </span>
        )}
      </div>
    </div>
  );
}
