import { apiGet } from "./api";
import type { Course, JobOpening } from "./pageContent";

export type BatchPublic = {
  id: number;
  name: string;
  startDate: string;
  endDate: string | null;
  mode: string;
  timetableNote: string;
  seatsTotal: number;
  status: "open" | "waitlist" | "full" | "closed";
  applyUrl: string;
  waitlistUrl: string;
  feeNote: string;
  showSeats: boolean;
  isCurrent: boolean;
};

export type CourseWithBatch = Course & {
  batches: BatchPublic[];
  currentBatch: BatchPublic | null;
  updatedAt: string;
};

export type PublicJob = JobOpening;
export type SiteSetting = {
  name: string;
  tagline: string;
  legalName: string;
  email: string;
  careersEmail: string;
  phone: string;
  location: string;
  address: string[];
  regions: string[];
  social: { label: string; href: string }[];
};

export async function getCourses(): Promise<CourseWithBatch[]> {
  const data = await apiGet<{ courses: CourseWithBatch[] }>("/courses/", ["courses"]);
  return data.courses;
}

export async function getCourse(slug: string): Promise<CourseWithBatch | null> {
  const res = await fetch(`${process.env.INTERNAL_API_BASE ?? "http://127.0.0.1:8000"}/courses/${slug}/`, {
    next: { tags: ["courses", `course:${slug}`], revalidate: 300 },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Content API /courses/${slug}/ returned ${res.status}`);
  const json = await res.json();
  return json.data.course as CourseWithBatch;
}

export async function getJobs(): Promise<PublicJob[]> {
  const data = await apiGet<{ jobs: PublicJob[] }>("/careers/", ["careers"]);
  return data.jobs;
}

export async function getJob(slug: string): Promise<PublicJob | null> {
  const res = await fetch(`${process.env.INTERNAL_API_BASE ?? "http://127.0.0.1:8000"}/careers/${slug}/`, {
    next: { tags: ["careers", `job:${slug}`], revalidate: 300 },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Content API /careers/${slug}/ returned ${res.status}`);
  const json = await res.json();
  return json.data.job as PublicJob;
}

export async function getSite(): Promise<{ site: SiteSetting; banners: Record<string, unknown> }> {
  return apiGet("/site/", ["site"]);
}
