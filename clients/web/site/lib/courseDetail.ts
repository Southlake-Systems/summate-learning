/**
 * The sections of a course page, edited in the CMS. Every one is optional: the
 * page leaves out whatever staff have not written.
 */
export type CourseDetail = {
  glance?: string;
  outcomes?: string[];
  flow?: {
    title: string;
    lede: string;
    blocks: {
      weeks: string;
      title: string;
      body: string;
      solo?: boolean;
      here?: boolean;
      total?: boolean;
    }[];
    notes: string[];
  };
  phases?: {
    title: string;
    lede: string;
    items: { name: string; weeks: string; summary: string; points: string[] }[];
  };
  syllabus?: {
    headers: string[];
    rows: string[][];
  };
  /** One set of cards per mode, because online and offline weeks differ. */
  week?: { mode: string; items: { title: string; body: string }[] }[];
  /** FDE only: what the role is, in plain words, and the jobs it leads to. */
  role?: {
    title: string;
    body: string;
    roles: string[];
    later: string[];
    note?: string;
  };
  /** FDE only: honest guidance for freshers on the path into an FDE role. */
  freshers?: {
    title: string;
    intro: string;
    roles: string;
    edge: string;
    path: string[];
  };
  /** Single courses only: the case for choosing FDE instead, near the top. */
  upsell?: {
    title: string;
    points: string[];
  };
  comparison?: { area: string; traditional: string; batch: string }[];
  tools?: string[];
  steps?: { title: string; body: string }[];
  faqs?: { q: string; a: string }[];
};
