import type { Tone } from "@/components/ui/display";

export type Course = {
  id: number; slug: string; title: string; short_title: string; category: string;
  tagline: string; duration: string; format: string; status: "open" | "soon" | "closed";
  flagship: boolean; skills: string[]; accent: string; sort_order: number;
};

export type Batch = {
  id: number; course: number; course_slug: string; course_title: string; name: string;
  start_date: string; end_date: string | null; mode: string; seats_total: number;
  status: "open" | "waitlist" | "full" | "closed";
  apply_url: string; waitlist_url: string; show_seats: boolean; is_current: boolean;
};

export type Job = {
  id: number; slug: string; title: string; area: string; location: string;
  employment: string; joining: string; summary: string; status: "open" | "closed";
  posted_on: string; expires_at: string | null; remote: boolean; subject: string;
  responsibilities: string[]; looking_for: string[]; nice_to_have: string[]; competencies: string[];
};

export type Banner = {
  id: number; key: string; enabled: boolean; kicker: string; title: string; body: string;
  text: string; cta_label: string; cta_url: string; starts_at: string | null; ends_at: string | null;
};

export type Click = { id: number; course_slug: string; batch_name: string; source: string; created_at: string };
export type State = { label: string; tone: Tone };

/* ---------- Dates ---------- */

const DAY = 86_400_000;

/** Calendar dates are read as local midnight; `new Date("2027-01-10")` would be UTC. */
export function parseDay(value: string) {
  const [y, m, d] = value.slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function dayString(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function today() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export const addDays = (date: Date, days: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

export const daysUntil = (date: Date) => Math.round((date.getTime() - today().getTime()) / DAY);

export const formatDay = (value: string | Date) =>
  (typeof value === "string" ? parseDay(value) : value).toLocaleDateString("en-IN", {
    day: "numeric", month: "long", year: "numeric",
  });

export const formatTime = (value: string) =>
  new Date(value).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export function inDays(date: Date) {
  const days = daysUntil(date);
  if (days === 0) return "today";
  if (days === 1) return "tomorrow";
  if (days === -1) return "yesterday";
  return days > 0 ? `in ${days} days` : `${-days} days ago`;
}

/** The API stores a moment; staff think in "last day to apply". */
export const momentToDay = (value: string | null) => (value ? dayString(new Date(value)) : "");
export function endOfDay(value: string) {
  if (!value) return null;
  const date = parseDay(value);
  date.setHours(23, 59, 0, 0);
  return date.toISOString();
}

export function momentToInput(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  return `${dayString(date)}T${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}
export const inputToMoment = (value: string) => (value ? new Date(value).toISOString() : null);

/* ---------- Course length ---------- */

export type Weeks = { offline: string; online: string };

/**
 * The API keeps length and format as text ("24 weeks offline · 30 weeks online",
 * "Offline & online"). The form asks for two numbers and writes both strings,
 * so they always agree and always read the same way.
 */
export function readWeeks(course: Pick<Course, "duration" | "format">): Weeks {
  const offline = course.duration.match(/(\d+)\s*weeks?\s*offline/i)?.[1] ?? "";
  const online = course.duration.match(/(\d+)\s*weeks?\s*online/i)?.[1] ?? "";
  if (offline || online) return { offline, online };
  const only = course.duration.match(/(\d+)\s*weeks?/i)?.[1] ?? "";
  return /online/i.test(course.format) && !/offline/i.test(course.format)
    ? { offline: "", online: only }
    : { offline: only, online: "" };
}

export function writeWeeks({ offline, online }: Weeks) {
  const off = Number(offline) || 0;
  const on = Number(online) || 0;
  if (off && on) return { duration: `${off} weeks offline · ${on} weeks online`, format: "Offline & online" };
  if (on) return { duration: `${on} weeks`, format: "Live online" };
  if (off) return { duration: `${off} weeks`, format: "Offline" };
  return { duration: "", format: "" };
}

/* ---------- State, said the same way on every screen ---------- */

export const COURSE_STATE: Record<Course["status"], State> = {
  open: { label: "Open for enrolment", tone: "live" },
  soon: { label: "Coming soon", tone: "attention" },
  closed: { label: "Hidden", tone: "off" },
};

export const BATCH_STATE: Record<Batch["status"], State> = {
  open: { label: "Taking applications", tone: "live" },
  waitlist: { label: "Waitlist", tone: "attention" },
  full: { label: "Full", tone: "attention" },
  closed: { label: "Closed", tone: "off" },
};

export function jobState(job: Job): State {
  if (job.status !== "open") return { label: "Closed", tone: "off" };
  if (job.expires_at && new Date(job.expires_at) <= new Date()) return { label: "Closing date passed", tone: "off" };
  return { label: "Open", tone: "live" };
}

export function bannerState(banner: Banner): State {
  if (!banner.enabled) return { label: "Off", tone: "off" };
  const now = new Date();
  if (banner.ends_at && new Date(banner.ends_at) <= now) return { label: "Ended", tone: "off" };
  if (banner.starts_at && new Date(banner.starts_at) > now) return { label: "Scheduled", tone: "attention" };
  return { label: "On", tone: "live" };
}

export const BANNER_PLACES: Record<string, { name: string; where: string }> = {
  announcement: { name: "Announcement bar", where: "Top of every page" },
  promo: { name: "Batch promo", where: "Home page" },
  placement: { name: "Placements", where: "Home page" },
  mentor_recruit: { name: "Teach with us", where: "Home page" },
};

/* ---------- Things staff should fix ---------- */

export type Issue = { id: string; title: string; detail: string; href: string };

export function findIssues(courses: Course[], batches: Batch[], jobs: Job[]): Issue[] {
  const issues: Issue[] = [];
  for (const course of courses) {
    if (course.status !== "open") continue;
    const own = batches.filter((b) => b.course === course.id);
    const main = own.find((b) => b.is_current);
    const href = `/courses?course=${course.id}`;
    if (!own.length) {
      issues.push({
        id: `c${course.id}`, title: `${course.title} has no batch`,
        detail: "It is open for enrolment, but there is nothing to apply for.", href,
      });
    } else if (main && main.status !== "open" && own.some((b) => b.status === "open")) {
      issues.push({
        id: `m${course.id}`, title: `${course.title} is showing a closed batch`,
        detail: `${main.name} is on the website while another batch is taking applications.`, href,
      });
    }
  }
  for (const batch of batches) {
    if (batch.status !== "open") continue;
    const href = `/courses?batch=${batch.id}`;
    if (daysUntil(parseDay(batch.start_date)) < 0) {
      issues.push({
        id: `s${batch.id}`, title: `${batch.name} has already started`,
        detail: `${batch.course_title} is still taking applications for it.`, href,
      });
    }
    if (!batch.apply_url) {
      issues.push({
        id: `a${batch.id}`, title: `${batch.name} has no application form`,
        detail: `Apply buttons for ${batch.course_title} go back to the course page.`, href,
      });
    }
  }
  for (const job of jobs) {
    if (job.status !== "open" || !job.expires_at) continue;
    const left = daysUntil(new Date(job.expires_at));
    if (left < 0) {
      issues.push({ id: `j${job.id}`, title: `${job.title} has passed its closing date`, detail: "It is no longer on the careers page. Close it or extend the date.", href: `/careers?job=${job.id}` });
    } else if (left <= 7) {
      issues.push({ id: `j${job.id}`, title: `${job.title} closes ${inDays(parseDay(momentToDay(job.expires_at)))}`, detail: "Extend the date if you are still hiring.", href: `/careers?job=${job.id}` });
    }
  }
  return issues;
}

/** admin.summate.dev manages summate.dev; anywhere else, assume the live site. */
export function websiteUrl() {
  if (typeof window !== "undefined" && window.location.hostname.startsWith("admin.")) {
    return `${window.location.protocol}//${window.location.host.slice("admin.".length)}`;
  }
  return "https://www.summatelearning.com";
}
