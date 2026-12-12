# Website review → code gap analysis

Source: **Summate Learning Website Review** (7 Dec 2026, revised 11 Dec 2026).
Compared against this repo at commit `20372a2` (12 Dec 2026).

Legend: **Done** · **Partial** · **Missing** · **External** (needs Summate content or an off-repo action)

---

## What has actually changed since the review

| Review claim | Reality in code |
| --- | --- |
| "Only the Full-Stack page has changed; it now matches the DevOps page." | True. `a7b2700` + `20372a2` rebuilt it; Full-Stack and DevOps share structure and FAQ. |
| — (not in review) | FDE now leads the course array, the Courses page hero card and the home Programs shelf (`be968e6`). This is the only part of section 3 already done. |

Everything else in the review is still open.

---

## 1. Priority fixes (5)

| # | Item | Status | Evidence / what is still there |
| --- | --- | --- | --- |
| 1 | Exact start date ("10 January 2027") | **Missing** — only "January 2027" | `lib/courseDetails.ts:50,135,299,481`; `lib/siteContent.ts:116,257`; `app/courses/page.tsx:82` ("Jan 2027"); `app/page.tsx:8`; `app/opengraph-image.tsx:39`. FAQ still says "scheduled" + "confirm exact start date in writing": `lib/pageContent.ts:749`. |
| 2 | "Get fee details" button + early-bird + reply time + instalments | **Missing** | No fee CTA anywhere. Fees FAQ only says "shared in writing": `lib/courseDetails.ts:68-71`, `lib/pageContent.ts:753`. |
| 3 | Real placement offer (ellow Launchpad, services, "maximum placement support") | **Missing** | Still the placeholder: "The full scope and terms will be published once finalised" `lib/courseDetails.ts:74`; `lib/siteContent.ts:93-101`. No ellow Launchpad copy, logo or link. Only Jyothis's bio mentions ellow.io (`lib/pageContent.ts:365`). |
| 4 | "Book a free demo" button + form | **Missing** | Zero matches for demo/booking in the codebase. |
| 5 | Seat numbers ("[30] seats per batch") | **Missing** | "Seats are limited" `lib/siteContent.ts:89`, `app/courses/[slug]/page.tsx:97`, `app/about/page.tsx:152`. |

---

## 2. Making FDE the main choice

| Item | Status | Evidence / gap |
| --- | --- | --- |
| 2.1 Comparison table (FS / DevOps / both / FDE) on Courses + FDE pages | **Missing** | No table. The FDE page's table is "typical courses vs Summate" (`app/courses/[slug]/page.tsx:326`). |
| 2.2 Home: FDE alone in hero; single courses as smaller "Prefer a shorter start?" cards | **Partial** | FDE leads the shelf, but hero still mentions both single courses inline (`components/marketing/sections.tsx:170-179`) and the single courses render as full cards in the same group (`sections.tsx:1140-1258`). |
| 2.2 Courses page: "Most Batch 1 learners choose FDE" line | **Missing** | — |
| 2.2 Who It's For cards → FDE offline / FDE online / Full-Stack | **Missing** | All three CTAs go to the apply form: `components/marketing/sections.tsx:1641-1654` and `1715-1727`; same on About (`app/about/page.tsx` personas). |
| 2.2 Apply form: FDE first and preselected; upgrade line on single-course pages | **Missing** | No on-site apply form in use. `components/ApplyForm.tsx` is unused dead code and sends nowhere. |
| 2.2 Header button "Apply for FDE" on home + FDE pages | **Missing** | Still "Apply for Batch 1" globally: `lib/siteContent.ts:71`, `components/SiteNav.tsx:157-161`. |
| 2.2 Mobile fixed bar (Apply for FDE + WhatsApp) | **Missing** | No mobile CTA bar. |
| 2.3 Plain-words FDE explainer under the FDE title + job roles + growth line + short name | **Partial** | The lede explains the stack (`lib/courseDetails.ts:483`) and the role is only defined in the bottom FAQ (`lib/courseDetails.ts:678`). No jobs block, no growth sentence, no "FDE: Full-Stack + DevOps + AI". |
| 2.4 FDE-only benefits (capstone defence, Career Accelerator 5 vs 3 mocks, bigger discount, scholarship, instalments) | **Missing** | `batchBenefits` is identical for all courses (`lib/siteContent.ts:461-473`); single courses claim the same Interview Lab and placement drives (`lib/courseDetails.ts:74`). |
| 2.5 Upsell box near the top of FS + DevOps pages; sentence after syllabus; online timetable explained | **Partial** | The upgrade line exists only inside the mid-page flow block: `lib/courseDetails.ts:92-93,180,344`. Timetables are in the batch cards (`lib/courseDetails.ts:161,325`). No top-of-page box, no post-syllabus line. |
| 2.6 Prove it (capstone partners, panel names, ellow logo, demo quotes) | **Missing** | No partner or panel content anywhere. |
| 2.7 "For freshers" block on FDE page + FAQ answer + "Take the Next Step" rewording | **Missing** | FDE step still says "move into an FDE, solutions or AI engineering role" (`lib/courseDetails.ts:674`). |

---

## 3. Placements page (section 4 of the review)

**Missing entirely.** No `/placements` route, no nav entry, no home/course placement block, no placement tables, no placement FAQ set.
The only placement copy is the placeholder banner and FAQ answer (`lib/siteContent.ts:93-101`, `lib/courseDetails.ts:74`).

---

## 4. Mistakes and contradictions (review section 5)

| Contradiction | Status | Evidence |
| --- | --- | --- |
| Coding experience: course pages "none" vs FAQ "basic familiarity helpful" | **Still there** | `lib/siteContent.ts:501`, `lib/pageContent.ts:757` vs `lib/courseDetails.ts:54`. |
| Working professionals vs offline Mon–Fri | **Still there** | `lib/siteContent.ts:505` vs `lib/courseDetails.ts:80`. |
| FDE "full-time" vs evening online batch | **Still there** | "commitment to a full-time, hands-on program" `lib/courseDetails.ts:486` vs evening schedule `511-515`. |
| FDE online phases overlap (weeks 1–18 and 17–30) | **Still there** | `lib/courseDetails.ts:511-512`. |
| Online "typical week" copied from offline | **Still there** | One shared `typicalWeek` for all three courses (`lib/courseDetails.ts:77-90`), including Friday build day and Saturday lab, while DevOps online is Tue/Thu/Sat. |
| Course lengths 12+14=26 vs FDE 24 | **Partial** | Flow now shows 24 weeks at one fee (`lib/courseDetails.ts:118-122`), but nothing explains the tracks run side by side. |
| Home tools list vs syllabus tools | **Still there** | Home strip: Next.js, Tailwind, Django, MongoDB, Figma, Vercel, Firebase (`components/marketing/sections.tsx:2673-2692`) vs course tools (`lib/courseDetails.ts:253-267`). |
| Faculty/placement promise vs "To be announced" cards | **Still there** | `lib/pageContent.ts:454-458` renders three blank people; home mentor section is commented out (`components/home/HomeView.tsx:41`). |
| About page typos (4) | **Still there** | `lib/siteContent.ts:183,190,214,221`. |

---

## 5. Page-by-page

| Page | Status | What is missing |
| --- | --- | --- |
| Home | **Missing** | Start date, demo button, placement block, "Meet the team" strip, path buttons → course pages, Marketing removal, tools fix. Order is unchanged: hero → Why → Programs → Personas → Difference → Batch 1 → Tools (`components/home/HomeView.tsx:32-42`). |
| Courses | **Partial** | No exact date or fee link on cards. "Coming next" block still present (`app/courses/page.tsx:159-203`) and Marketing still in the data (`lib/pageContent.ts:94-106`), so it also appears in the jump nav. |
| FDE course page | **Partial** | No fee button, no placement detail, no roles/"Who this is for" line. "Indicative outline… confirmed before the batch starts" still on curriculum and syllabus (`app/courses/[slug]/page.tsx:245,307`). |
| Full-Stack page | **Partial** | Upsell box missing; still uses the shared OG image (`lib/seo.ts:5-9`). |
| DevOps page | **Partial** | Typical week unfixed; upsell missing; URL still `/courses/devops-engineering`. |
| About / Leadership / MD | **Partial** | About wording untouched. MD page still carries sports/essay prizes (`lib/pageContent.ts:229-230`). Leadership "name printed twice" needs a visual check. |
| Faculty & Mentors | **Missing** | Three "To be announced" cards (`lib/pageContent.ts:454-458`). |
| Careers | **Missing** | "AI Software Engineering Trainer — joining within one month" still public (`lib/pageContent.ts:558-563`). |
| Contact | **Missing** | Form still opens the visitor's email app (`components/site/ContactForm.tsx:9-12,40`); no WhatsApp, office hours or counsellor; only the Palarivattom address (`app/contact/page.tsx:57-77`). |
| FAQ | **Missing** | Fees/start-date/placement/coding/working-professional answers all unchanged; no demo, instalment, refund or laptop questions (`lib/pageContent.ts:742-800`). |
| Summate Circle | **Partial** | Join still a Google Form (`lib/siteContent.ts:14-15`); "who can join" answer still ambiguous (`lib/pageContent.ts:771`). |
| Blog | **Partial** | 3 posts now, but none of the suggested search-led titles. |
| Terms | **Missing** | No refund summary, only "shared before you enrol" (`app/terms/page.tsx:27-29`). |
| Privacy | **Partial** | Grievance contact is a generic inbox; no tool list (Zoho, Meta, GA) and no cookie notice (`app/privacy/page.tsx:74-78`). |
| Site-wide | **Missing** | Facebook link is still a share URL (`lib/siteContent.ts:37`); every page uses one FDE OG image (`lib/seo.ts:5-9`, single `app/opengraph-image.tsx`). |

---

## 6. Forms and Zoho CRM (review section 7)

**Missing, all of it.**

- `APPLY_FORM_URL` is a Google Form and every CTA deep-links to it (`lib/siteContent.ts:10-11`); `/apply` just redirects there (`next.config.mjs`).
- Contact is `mailto` (`components/site/ContactForm.tsx:40`).
- Circle is a Google Form (`lib/siteContent.ts:14-15`).
- No Zoho embed, no webhook, no `/apply` page, no hidden UTM fields, no `/thank-you` URL, no consent checkbox linking to the privacy policy.

---

## 7. SEO, tracking, technical (review section 8)

| Item | Status | Evidence |
| --- | --- | --- |
| GA4 + Meta Pixel | **Partial** | Code is ready and env-gated (`components/analytics/Analytics.tsx`, `lib/analytics.ts:15-16`), but `.env.example` still has both commented out — confirm the production IDs are set. No Zoho SalesIQ/page-tracking. |
| Conversions on thank-you pages + WhatsApp/phone clicks | **Partial** | Events fire on form submit only (`components/site/ContactForm.tsx:38-39`); no thank-you routes, no call/WhatsApp click tracking. |
| Search Console + sitemap | **Partial** | Verification file present (`public/google813320368e7dd7c2.html`), sitemap and robots are correct (`app/sitemap.ts`, `app/robots.ts`); submission is external. |
| Structured data | **Partial** | Course + Organization + FAQPage exist (`app/layout.tsx:96`, `app/faq/page.tsx:19`, `app/courses/[slug]/page.tsx:42`). Course markup has no `startDate` and no `offers`. |
| Page titles include location | **Partial** | Only the FDE title includes Kochi (`lib/courseDetails.ts:474`); Full-Stack and DevOps titles do not (`lib/courseDetails.ts:128,292`). |
| Domain confusion, GBP, mobile/PageSpeed | **External** | Not code. |

---

## 8. Knovista lessons + Infopark

| Item | Status |
| --- | --- |
| Outcome headline replacing "You are more than what you already know" | **Missing** (`components/marketing/sections.tsx:145-161`) |
| Number strip (24 weeks · 1 client project · 65% lab · 30 seats · 580+ companies) | **Missing** — `stats` exists but is unused (`lib/siteContent.ts:145-153`) |
| Hero call + WhatsApp buttons | **Missing** |
| 60-second branch video, Life at Summate gallery, demo dates block | **Missing** |
| 4-field inquiry form after hero and before footer | **Missing** |
| Accreditations (Udyam / Startup India / KSUM) | **Missing** |
| "Hire from Summate" page | **Missing** |
| Real mentor cards | **Missing** (`components/marketing/sections.tsx:3154`, commented out on home) |
| Testimonials / Google reviews | **Missing** (`lib/siteContent.ts:447-456` is an empty state) |
| Infopark campus as a selling point | **Missing completely** — zero occurrences of "Infopark" or "Kakkanad" in the repo; no branch address, no two-address contact block, no Infopark page copy, no GBP description |

---

## 9. Developer checklist status (review p.22)

**By 12 December** — 1 of 8 done (tracking code written, IDs unconfirmed).

**By 15 December** — 3 of 19 partial (FDE leads the shelf, FDE explained in FAQ, single courses carry timetables); everything else missing.

**Before 10 January** — 2 of 6 partial (FAQ schema, Search Console file); blog topics, separate OG images, refund/grievance, mobile testing still open.

---

## Recommended build order

1. **Content truth pass (fast, unblocks everything):** exact date, seat number, fee CTA, placement wording, fix the five contradictions and the Freshers block. Most of this is data-only edits in `lib/courseDetails.ts`, `lib/siteContent.ts`, `lib/pageContent.ts`.
2. **Conversion layer:** one reusable Zoho (or interim) lead form with UTM hidden fields + consent, `/thank-you`, demo booking, WhatsApp/call links, mobile CTA bar, GA/Pixel conversion events.
3. **FDE merchandising:** comparison table, placements page, path buttons, header label, upsell boxes, FDE-only benefits.
4. **Infopark repositioning:** two addresses, campus block, course mode lines, GBP copy, meta/ads targets.
5. **Polish:** About typos, faculty cards, careers listing, OG images per course, refund/grievance, blog posts.

**Blocked on Summate, not on code:** exact date, seat count, reply time, early-bird deadline, ellow Launchpad services and logo, capstone partners, panel names, demo dates, campus photos, headline choice, accreditation registrations, legal review.
