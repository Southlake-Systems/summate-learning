import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { APPLY_URL, banners, site } from "../clients/web/site/lib/siteContent";
import { careers, courses, plannedCourses } from "../clients/web/site/lib/pageContent";
import { BATCH_SEATS, BATCH_START_ISO } from "../clients/web/site/lib/batch";

const here = dirname(fileURLToPath(import.meta.url));
const outPath = resolve(here, "../backend/seed/content.json");

const bannerRows = [
  {
    key: "announcement",
    enabled: banners.announcement.enabled,
    text: banners.announcement.text,
    cta_label: banners.announcement.cta,
    cta_url: banners.announcement.href,
    sort_order: 0,
  },
  {
    key: "promo",
    enabled: banners.promo.enabled,
    kicker: banners.promo.kicker,
    title: banners.promo.title,
    body: banners.promo.body,
    cta_label: banners.promo.cta,
    cta_url: banners.promo.href,
    sort_order: 1,
  },
  {
    key: "placement",
    enabled: banners.placement.enabled,
    kicker: banners.placement.kicker,
    title: banners.placement.title,
    body: banners.placement.body,
    cta_label: banners.placement.cta,
    cta_url: banners.placement.href,
    placeholder: Boolean((banners.placement as { placeholder?: boolean }).placeholder),
    sort_order: 2,
  },
  {
    key: "mentor_recruit",
    enabled: banners.mentorRecruit.enabled,
    kicker: banners.mentorRecruit.kicker,
    title: banners.mentorRecruit.title,
    body: banners.mentorRecruit.body,
    cta_label: banners.mentorRecruit.cta,
    cta_url: banners.mentorRecruit.href,
    sort_order: 3,
  },
];

const allCourses = [...courses, ...plannedCourses];
const courseRows = allCourses.map((course) => ({
  slug: course.slug,
  title: course.title,
  short_title: course.shortTitle ?? "",
  category: course.category,
  tagline: course.tagline,
  duration: course.duration,
  format: course.format,
  status: course.status,
  flagship: Boolean(course.flagship),
  highlight: course.highlight ?? "",
  skills: course.skills,
  accent: course.accent,
  gradient: course.gradient,
  batch:
    course.status === "open"
      ? {
          name: "Batch 1",
          start_date: BATCH_START_ISO,
          mode: course.format,
          seats_total: BATCH_SEATS,
          status: "open",
          apply_url: APPLY_URL,
          fee_note:
            "Early-bird offer for Batch 1. Instalments available. Refund terms are shared in writing before you enrol.",
          show_seats: true,
        }
      : null,
}));

const jobRows = careers.openings.map((role) => ({
  slug: role.slug,
  title: role.title,
  area: role.area,
  location: role.location,
  employment: role.employment,
  joining: role.joining,
  summary: role.summary,
  status: "open",
  posted_on: role.postedOn,
  remote: Boolean(role.remote),
  subject: role.subject,
  responsibilities: role.responsibilities ?? [],
  looking_for: role.lookingFor ?? [],
  nice_to_have: role.niceToHave ?? [],
  competencies: role.competencies ?? [],
}));

const payload = {
  site: {
    name: site.name,
    tagline: site.tagline,
    legal_name: site.legalName,
    email: site.email,
    careers_email: site.careersEmail,
    phone: site.phone,
    location: site.location,
    address: site.address,
    regions: site.regions,
    social: site.social,
  },
  banners: bannerRows,
  courses: courseRows,
  jobs: jobRows,
};

mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, `${JSON.stringify(payload, null, 2)}\n`);
console.log(`Wrote ${outPath}`);
