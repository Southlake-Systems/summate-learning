"use client";

import { useEffect, useState } from "react";
import { api, firstError } from "@/lib/api";
import { dayString, formatDay } from "@/lib/content";
import { EmptyState, Loading, Notice, PageHeader, Panel } from "@/components/ui";

type Entry = { id: number; actor: string; summary: string; created_at: string };

export default function ActivityPage() {
  const [rows, setRows] = useState<Entry[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ activity: Entry[] }>("/manage/activity/")
      .then((d) => setRows(d.activity))
      .catch((err) => setError(firstError(err)));
  }, []);

  const days = new Map<string, Entry[]>();
  for (const row of rows ?? []) {
    const day = dayString(new Date(row.created_at));
    days.set(day, [...(days.get(day) ?? []), row]);
  }

  return (
    <div className="grid gap-6">
      <PageHeader title="Activity" intro="The last 200 changes made here, and who made them." />
      {error && <Notice tone="danger" title="Couldn't load activity">{error}</Notice>}
      {!rows && !error && <Loading />}
      {rows?.length === 0 && <Panel><EmptyState title="No changes yet">Edits to courses, batches, roles and banners are recorded here.</EmptyState></Panel>}
      {[...days].map(([day, entries]) => (
        <Panel key={day} title={formatDay(day)}>
          <ul className="mt-2 divide-y divide-line">
            {entries.map((entry) => (
              <li key={entry.id} className="grid gap-x-5 px-5 py-2.5 sm:grid-cols-[84px_120px_1fr]">
                <time dateTime={entry.created_at} className="text-small leading-6 text-muted">
                  {new Date(entry.created_at).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}
                </time>
                <span className="truncate font-semibold">{entry.actor}</span>
                <span className="min-w-0 break-words">{entry.summary}</span>
              </li>
            ))}
          </ul>
        </Panel>
      ))}
    </div>
  );
}
