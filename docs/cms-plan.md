# CMS plan: courses, batches, careers, site and banners

Status: **built on the branch `feat/cms-wagtail`**. Written 21 Dec 2026 as a proposal. The sections below are the original plan; this list is what changed.

- **Wagtail:** yes. The old Next.js admin is removed.
- **Seats:** 30 for each mode by default. Each batch has its own number.
- **Seats left:** never shown publicly. Staff see it on the batches list.
- **Dates differ by course, so there is no Intake.** Each batch has its own name, start date, last day to apply and end date. The last day defaults to the day before classes start.
- **Applications closed** offers WhatsApp. A full batch offers the waitlist form if there is one.
- **Banners:** the two real slots are the announcement bar and the home page promo. The website never displayed the old banners, so both came across as drafts. The placement and mentor banners were not carried over.
- **Archive** is Wagtail's Unpublish. Deleting a course is blocked while it has batches.
- **Not built:** redirects when a page address changes, approval workflow, share images per course, and everything in phase 5.
- **Still written in code:** the FDE comparison table, the founding-batch sections (they disappear when Batch 1 is over), FAQs, leadership and other general pages. Dates, batch names, seats and phone numbers inside them come from the CMS.

## 1. What is wrong today

You are right about the ambiguous columns, but there is a bigger problem: **several fields save successfully and never reach the website.**

### 1.1 The admin and the site are not fully connected

| What staff do | What happens on the site |
| --- | --- |
| Edit a banner | Nothing. The site reads `banners` from `lib/siteContent.ts`; `getSite()` is never called. |
| Edit phone, email, address, tagline | Nothing, for the same reason. |
| Edit a course | `/courses` changes. The home page does not (`sections.tsx` uses the static `courses` array). |
| Create a course | It is listed on `/courses`, but its own page is a 404, because page content comes from `lib/courseDetails.ts`. The local `test-course` row is in this state now. |
| Add the first batch to a new course | Not possible. The admin can only duplicate an existing batch. |
| Change a batch start date | `/courses` changes. The course page still prints the date from `lib/batch.ts`, while its hidden search data uses the new one. |
| Fill in batch mode, end date, fee note, timetable note, SEO title or SEO description | Never shown anywhere. |

"Batch 1" and "10 January 2027" are also typed by hand across the home, about, FAQ, leadership, footer and share-image code. Opening Batch 2 today means a developer editing many files.

### 1.2 Columns that create ambiguity

| Fields today | Why it is ambiguous | Fix |
| --- | --- | --- |
| `Course.status` and `Batch.status` | Both say open/closed and can disagree. On a course, "closed" also means "hidden". | Separate *published* from *accepting applications*; calculate the second. |
| `is_current`, `sort_order`, `start_date` | Three ways to choose the main batch. A closed batch marked "current" beats an open one. | Remove `is_current`. The next open batch by date wins. |
| `Course.duration` = "24 weeks offline · 30 weeks online" | Two facts in one text box. | Weeks as a number, per delivery mode. |
| `Course.format` and `Batch.mode` | The same fact in two free-text boxes. | One fixed choice: Offline or Online. |
| `tagline`, `highlight`, page `lede`, `seo_description` | Four descriptions with no rule about which appears where. | One summary, one page introduction, an optional search override. |
| `apply_url` on every batch | The same Google Form pasted repeatedly; one missed edit sends applicants to the wrong form. | One default in Site settings, with an optional course override. |
| `fee_note` on every batch | Identical text copied each time. | One admissions note in Site settings. |
| `accent`, `gradient` | Staff type raw colour codes and CSS. | Pick a theme from a short list. |
| Banner `text`, `title`, `body`, `placeholder` | One table serves four different designs, so some fields do nothing. | A form per banner type, showing only the fields it uses. |
| Job `remote`, `location`, `employment` | "Remote" can contradict the location text. The AI trainer is marked remote but becomes hybrid; Google allows its remote tag only for 100% remote jobs. | Workplace type, office and employment type as fixed choices. |
| Job `subject` | Always "Application – {title}". | Generate it. |
| Job `expires_at` | The site ignores it when telling Google the end date and uses posting date + 90 days. | One closing date controls both. |
| Site `tagline`, `location`, `address` | The tagline is really a batch announcement; the location repeats the address. | Remove the tagline; use one structured address. |

### 1.3 Not production-ready yet

- Course and job edits go live on save. There are no drafts, previews or undo.
- Deleting a course permanently deletes its batches.
- Every staff user can change everything. There are no roles.
- `SECRET_KEY`, `DEBUG` and `ALLOWED_HOSTS` have unsafe defaults. Login tokens sit in browser `localStorage`.
- There are no tests, CI or deployment files.
- Blogs use a separate admin that is **open to anyone when `BLOG_ADMIN_PASSWORD` is unset**.

## 2. What established systems do

| System | Practice | What we take from it |
| --- | --- | --- |
| [Open edX course catalogue](https://github.com/openedx/course-discovery/blob/master/course_discovery/apps/course_metadata/models.py) | `Course` holds lasting content; `CourseRun` holds dates, enrolment window and status. Labels such as "Starting Soon" and "Archived" are calculated from dates. | Course and batch stay separate; availability is calculated. |
| [Arlo](https://support.arlo.co/hc/en-gb/articles/211900803-Manage-Waiting-Lists) (training management) | When a scheduled course is full, the website offers its waiting list. | Full batches switch to the waitlist by themselves. |
| [Greenhouse](https://developers.greenhouse.io/job-board.html) (hiring) | Departments and offices are shared records. Posts carry a first-published date and an application deadline. | Fixed lists, automatic posting date, explicit closing date. |
| [Google job posting rules](https://developers.google.com/search/docs/appearance/structured-data/job-posting) | Fixed employment types. Expired jobs must be removed or marked expired. | Our choices match Google's values; closed jobs come down automatically. |
| [Salesforce Commerce slots](https://trailhead.salesforce.com/content/learn/modules/cc-create-functional-consulting-documents/cc-doc-content-assets-and-slots) | A fixed slot can hold several scheduled banners. Rank decides; the latest edit breaks ties. A default avoids an empty slot. | Slots with schedule, priority and fallback. |
| [Wagtail](https://docs.wagtail.org/en/stable/topics/snippets/features.html) (Django CMS) | Drafts, revisions, previews, scheduled publishing and approval workflow. | Use it instead of writing these ourselves. |

Google [retired its course-info search result](https://developers.google.com/search/updates) in 2025, so we keep the course markup simple and do not add fields for it.

## 3. Rules for the new system

1. **One fact, one place.** A start date or phone number is typed once.
2. **Calculate, don't ask.** If dates and seats determine a status, staff cannot type it.
3. **Choices, not free text**, wherever the site or Google expects set values.
4. **Every field shows on the site.** Its help text says where. A field with no use is removed.
5. **Nothing goes live by accident.** Draft → preview → publish, with history.

## 4. New structure

```
Intake  "Batch 1", starts 10 Jan 2027
   │
   └── Batch = Intake + Course + Mode      e.g. Batch 1 · FDE · Offline
                   │
Course ── Course delivery (one per mode: weeks, timetable)
   └───── Page content (outcomes, phases, syllabus, tools, FAQs)

Department ── Job          Banner slot ── Banner          Site settings (one record)
```

### Course: what we teach

| Field | Type | Rule |
| --- | --- | --- |
| Title | Text | Required, 80 characters |
| Short name | Text | Required, 24 characters; menus and small labels |
| URL slug | Automatic | Changing it after publishing creates a redirect |
| Category | Choice | From an admin-managed list |
| Summary | Text | Required, 160 characters; course cards, and search by default |
| Page introduction | Text | Top of the course page |
| Skills | List | 3 to 8 |
| Theme | Choice | Approved brand palettes |
| Flagship | Yes/no | The database allows only one |
| Application form | Link | Optional; shows "Using site default" when empty |
| Page content | Sections | Outcomes, phases, syllabus, weekly pattern, tools, comparison, FAQs, and optional FDE blocks |
| Search title, description, share image | Overrides | Collapsed; shows the fallback being used |

**Course delivery**, one per mode offered: mode (Offline / Online), weeks, timetable points, "best for" points. "24 weeks offline · 30 weeks online" is generated from this.

### Intake: when a group starts

Name ("Batch 1"), start date, applications open, applications close. FDE, Full-Stack and DevOps share Batch 1, so moving its date is **one edit**. A course starting on another date gets its own intake.

### Batch: one course, in one mode, in one intake

| Field | Rule |
| --- | --- |
| Intake, course, mode | Required; no duplicates; the course must offer that mode |
| Seats | Required, at least 1 |
| Seats confirmed | Updated by admissions, because applications go through Google Forms |
| Applications | Automatic / Paused |
| Cancelled | Yes/no, with a reason |

End date is start date + course weeks, with an optional override for holidays.

**Batch status is always calculated.** The first matching row wins:

| Condition | Status | Button on the site |
| --- | --- | --- |
| Cancelled | Cancelled | None |
| End date passed | Completed | None |
| Start date reached | In progress | Next batch, if any |
| Before applications open | Opening soon | Ask on WhatsApp |
| Closing date passed, or paused | Applications closed | Ask on WhatsApp |
| Confirmed seats ≥ seats | Full | Join the waitlist |
| Otherwise | Open | Apply for {intake} |

A published course shows "Now enrolling" when it has an open batch, and "Coming soon" when it has none. With no waitlist link set, a full batch falls back to WhatsApp.

### Banner

| Slot | Fields |
| --- | --- |
| Announcement bar (every page) | Message (90 characters), button |
| Home page promo | Small heading, title, body, button |

Both also have an internal name, start and end time, priority, and "use as fallback". The highest priority live banner wins, then the most recently edited. The form warns when two banners overlap.

- **Button** is a choice: apply for a course, open a site page, WhatsApp, or an external link. Links to our own pages therefore cannot be mistyped.
- **Live details** such as `{start_date}` and `{seats}` can be inserted from a menu. They read from the chosen batch, and the banner comes down when that batch stops accepting applications.

"Placements" and "Teach with us" are permanent home page sections, not banners. They move to **Home page sections**.

### Job

| Field | Rule |
| --- | --- |
| Title, summary | Required; title is the job name only |
| Department | Choice from an admin-managed list |
| Employment type | Full-time, part-time, contract, internship, temporary |
| Workplace | On-site, hybrid, or fully remote. A note covers "remote at first, then hybrid" |
| Office | Required unless fully remote |
| Joining | Immediate, 15 days, 1 month, 2 months, flexible |
| Responsibilities, requirements | At least 3 each |
| Nice to have, key skills | Optional lists |
| Salary range | Optional; hidden unless both ends are filled |
| Closing date | Required, default 60 days. At this date the job leaves the site and Google data |

Posting date and email subject are automatic.

### Site settings

Brand and legal name, emails, phone, WhatsApp number (defaults to the phone), structured address, regions served, social links by platform, default application form, default waitlist form, Circle form, admissions and fee note.

## 5. How to build it

**Recommendation: use Wagtail for the admin, on the Django backend you already have.**

| | Extend the custom Next.js admin | Wagtail (recommended) |
| --- | --- | --- |
| Drafts, history, previews, scheduling | Build all of it | Included; site preview needs wiring |
| Roles, approvals, user management, images | Build all of it | Included |
| Look and layout | Full control | Standard Wagtail, with our logo and colours |
| Long-term upkeep | Ours | Mostly the Wagtail project |

Wagtail 8.1.1 lists support for Django 6.1 and Python 3.13, which you run. The cost is replacing the current admin screens (about 1,400 lines, not yet committed). The public website, its design and the `/go/apply` click tracking all stay.

- **Public API:** the site keeps reading JSON from Django. The API sends finished facts (status, button label, button link), so pages never recalculate them.
- **Freshness:** publishing refreshes affected pages as today. A job every 5 minutes does the same when a date passes. Failed refreshes are logged and retried.
- **If the API is down:** pages keep their last good version.
- **Deleting:** courses, batches and jobs are archived. Permanent delete is admin-only and blocked when a course has batches.

| Role | Courses | Batches | Jobs | Banners | Site settings, users |
| --- | --- | --- | --- | --- | --- |
| Admin | Publish | Publish | Publish | Publish | Yes |
| Marketing | Publish | View | View | Publish | No |
| Admissions | View | Publish | View | View | No |
| HR | View | View | Publish | View | No |

## 6. Phases

Each phase is its own pull request and leaves the site working.

**0. Safety.** Commit the current monorepo move as a baseline. Remove unsafe setting defaults, lock the blog admin when no password is set, add CI, and back up the database.
*Done when:* the backend refuses to start in production without its secrets.

**1. Data structure.** Add the new models, calculated statuses, database rules and migration (section 7). Keep the old tables.
*Done when:* tests cover every status row above, including the exact opening, closing and start dates in India time.

**2. Admin.** Install Wagtail; build the forms, roles, history, archive and dashboard. The dashboard flags courses without an upcoming batch, batches closing soon, nearly full batches, expiring jobs and empty banner slots.
*Done when:* staff can create a course with its first batch without a developer.

**3. Connect the whole site.** Move `courseDetails.ts`, `batch.ts`, `banners`, `site` and the static course list into the CMS. Replace every typed batch name, date and seat count. Add draft preview.
*Done when:* changing the Batch 1 date once updates every page, share image and search description, and a search of the code finds no typed batch dates.

**4. Launch.** Staging run with real staff, deployment files, automated backups with a tested restore, error alerts, a short staff guide. Then remove the old admin and tables.
*Done when:* staff complete five tasks unaided: move a date, open Batch 2, fill a batch, run a scheduled banner, close a job.

**5. Later.** Blogs have moved. Move FAQs, leadership, faculty and testimonials into the same admin. Bring applications in-house so confirmed seats are counted automatically.

Opening a new batch then takes three steps: create the intake, select courses and modes (seats are prefilled), publish.

## 7. Moving existing data

| Today | Becomes |
| --- | --- |
| 3 batches called "Batch 1", mode "Offline & online" | 1 intake and 6 batches (3 courses × 2 modes) |
| "24 weeks offline · 30 weeks online" | Two deliveries: 24 and 30 weeks |
| Marketing course, status "soon" | Published course with no batch, so it shows "Coming soon" |
| `test-course` | Not migrated |
| 4 banners | 2 banners and 2 home page sections |
| 3 jobs | 3 jobs; AI trainer becomes hybrid with a "remote at first" note |
| Page content in `courseDetails.ts` | Imported by script and compared page by page |

The migration can be rehearsed on a copy, and it stops with an error on any value it cannot convert.

## 8. Decisions needed

1. **Admin:** Wagtail (recommended), or keep the custom admin and build the missing features?
2. **Seats:** is it 30 for each mode, or 30 shared between offline and online? The plan assumes **30 each**, which publishes 60 places per course. If shared, both modes draw on one pool.
3. **Seats left:** show "6 seats left" publicly, or only "30 seats per batch"? The plan assumes **the total only**.
4. **Application closing date for Batch 1:** we have none on record. The plan assumes **the day before classes start (9 January 2027)**.
