/** Everything the website reads from the CMS. One cache tag, so one publish refreshes it all. */
import { cache } from "react";
import { siteTools, type LinkButton, type SiteData } from "./live";
import type { CourseDetail } from "./courseDetail";

const API_BASE = process.env.INTERNAL_API_BASE ?? "http://127.0.0.1:8000";

async function api<T>(path: string): Promise<T | null> {
  const res = await fetch(`${API_BASE}${path}`, { next: { tags: ["content"], revalidate: 300 } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Content API ${path} returned ${res.status}`);
  return ((await res.json()) as { data: T }).data;
}

export type Batch = {
  id: number;
  name: string;
  mode: "offline" | "online";
  startDate: string;
  startLabel: string;
  endDate: string | null;
  lastDay: string;
  lastDayLabel: string;
  seats: number;
  status: "open" | "opening_soon" | "full" | "closed";
  statusLabel: string;
};

export type Delivery = {
  mode: "offline" | "online";
  tag: string;
  title: string;
  weeks: number;
  points: string[];
  highlight: boolean;
  batch: Batch | null;
};

/** A course as lists and cards need it. */
export type Course = {
  slug: string;
  title: string;
  shortTitle: string;
  category: string;
  tagline: string;
  highlight: string;
  duration: string;
  format: string;
  /** "soon" means listed, with nothing to read or apply for yet. */
  status: "open" | "soon";
  flagship: boolean;
  skills: string[];
  accent: string;
  gradient: string;
  hasPage: boolean;
  batch: Batch | null;
  apply: LinkButton & { open: boolean };
};

export type CoursePage = Course & {
  lede: string;
  alt: string;
  batchesIntro: string;
  batchesNote: string;
  feeNote: string;
  seo: { title: string; description: string };
  deliveries: Delivery[];
  detail: CourseDetail | null;
};

export type JobOpening = {
  slug: string;
  title: string;
  area: string;
  summary: string;
  location: string;
  remote: boolean;
  office: { city: string; state: string } | null;
  employment: string;
  /** Google's job posting type, such as FULL_TIME. */
  employmentType: string;
  joining: string;
  postedOn: string;
  closesOn: string;
  closesLabel: string;
  salary: { min: number; max: number; label: string } | null;
  subject: string;
  responsibilities: string[];
  lookingFor: string[];
  niceToHave: string[];
  competencies: string[];
};

export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  /** Markdown, drawn by BlogBody. */
  content: string;
  coverImage: string;
  author: string;
  authorLink: string;
  tags: string[];
  publishedAt: string;
  updatedAt: string;
};

export const getSite = cache(async () => {
  const data = await api<SiteData>("/site/");
  if (!data) throw new Error("The CMS has no site settings.");
  return siteTools(data);
});

export const getCourses = cache(async () => (await api<{ courses: Course[] }>("/courses/"))?.courses ?? []);

export const getCourse = cache(
  async (slug: string) => (await api<{ course: CoursePage }>(`/courses/${encodeURIComponent(slug)}/`))?.course ?? null
);

export const getJobs = cache(async () => (await api<{ jobs: JobOpening[] }>("/careers/"))?.jobs ?? []);

export const getJob = cache(
  async (slug: string) => (await api<{ job: JobOpening }>(`/careers/${encodeURIComponent(slug)}/`))?.job ?? null
);

/** Published posts, newest first. */
export const getPosts = cache(async () => (await api<{ posts: BlogPost[] }>("/blog/"))?.posts ?? []);

export const getPost = cache(
  async (slug: string) => (await api<{ post: BlogPost }>(`/blog/${encodeURIComponent(slug)}/`))?.post ?? null
);

export type Preview =
  | { kind: "course"; payload: CoursePage }
  | { kind: "job"; payload: JobOpening }
  | { kind: "post"; payload: BlogPost }
  | { kind: "announcement"; payload: NonNullable<SiteData["banners"]["announcement"]> }
  | { kind: "promo"; payload: NonNullable<SiteData["banners"]["promo"]> };

/** An unpublished draft. Never cached. */
export async function getPreview(token: string): Promise<Preview | null> {
  const res = await fetch(`${API_BASE}/preview/${encodeURIComponent(token)}/`, { cache: "no-store" });
  if (!res.ok) return null;
  return (await res.json()).data as Preview;
}
