"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";
import { api, firstError } from "@/lib/api";
import { formatDay, jobState, momentToDay, type Job } from "@/lib/content";
import JobEditor from "@/components/JobEditor";
import { Button, EmptyState, Loading, Notice, PageHeader, Panel, StatusTag, useFeedback } from "@/components/ui";

function Careers() {
  const { toast } = useFeedback();
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [jobs, setJobs] = useState<Job[] | null>(null);
  const [editing, setEditing] = useState<Job | "new" | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setJobs((await api<{ jobs: Job[] }>("/careers/manage/jobs/")).jobs);
      setError("");
    } catch (err) {
      setError(firstError(err));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const jobParam = Number(params.get("job"));
  useEffect(() => {
    if (!jobs || !jobParam) return;
    const job = jobs.find((j) => j.id === jobParam);
    if (job) setEditing(job);
    router.replace(pathname, { scroll: false });
  }, [jobs, jobParam, router, pathname]);

  function saved(message: string) {
    setEditing(null);
    toast(message);
    load();
  }

  if (!jobs) return error ? <Notice tone="danger" title="Couldn't load roles">{error}</Notice> : <Loading />;
  const newRole = (
    <Button variant="primary" onClick={() => setEditing("new")}>
      <Plus size={18} aria-hidden="true" /> New role
    </Button>
  );

  return (
    <div className="grid gap-6">
      <PageHeader title="Careers" intro="Roles listed on the careers page. Applications arrive by email." actions={newRole} />
      {error && <Notice tone="danger" title="Couldn't refresh the list">{error}</Notice>}
      <Panel>
        {jobs.length === 0 ? (
          <EmptyState title="No roles yet">Create one when you are ready to hire.</EmptyState>
        ) : (
          <ul className="divide-y divide-line">
            {jobs.map((job) => {
              const state = jobState(job);
              return (
                <li key={job.id} className="relative grid gap-x-6 gap-y-1.5 px-5 py-4 hover:bg-canvas sm:grid-cols-[1fr_190px]">
                  <div className="min-w-0">
                    <button
                      type="button"
                      aria-label={`Edit ${job.title}`}
                      className="text-left font-semibold text-action after:absolute after:inset-0 hover:underline"
                      onClick={() => setEditing(job)}
                    >
                      {job.title}
                    </button>
                    <p className="text-body">{[job.area, job.location].filter(Boolean).join(", ")}</p>
                  </div>
                  <div className="sm:text-right">
                    <StatusTag tone={state.tone}>{state.label}</StatusTag>
                    <p className="mt-1 text-small text-muted">
                      {job.expires_at ? `Last day ${formatDay(momentToDay(job.expires_at))}` : "No closing date"}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>
      {editing && <JobEditor job={editing === "new" ? null : editing} onSaved={saved} onClose={() => setEditing(null)} />}
    </div>
  );
}

export default function CareersPage() {
  return <Suspense fallback={<Loading />}><Careers /></Suspense>;
}
