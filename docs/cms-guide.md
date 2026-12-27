# Using the Summate admin

Sign in at `/cms/`. The Overview shows your batches on a calendar, what needs attention, and how many people pressed Apply in the last 30 days.

**Publish** puts a change on the website within seconds. **Save draft** (the arrow beside Publish) keeps it private. The phone icon at the top right shows a preview. The clock icon shows older versions, and you can go back to any of them.

## Batches

A batch is one course, taught one way, from one start date. The offline and online groups are two batches.

| To do this | Do this |
| --- | --- |
| Open a new batch | Batches → Add batch. Choose the course, name and start date, then Publish |
| Move a start date | Change it on that batch and publish. Every page updates |
| Set the last day to apply | Fill in **Last day to apply**. Empty means the day before classes start |
| Open applications later | Fill in **Applications open** |
| Change the seats | Change **Seats**. Each batch has its own number |
| Record people joining | Update **Seats taken**. Visitors never see it |
| Stop applications now | Tick **Pause applications** |
| Call it off | Tick **Cancelled**. The record stays |

You never set a status. It is worked out from the dates and seats:

| Status | When | The website's button |
| --- | --- | --- |
| Opening soon | Before applications open | Ask about the next batch |
| Taking applications | Until the last day to apply | Apply for Batch 2 |
| Full | Seats taken reaches the seats | Join the waitlist |
| Applications closed | After the last day, or paused | Ask about the next batch |
| In progress, Completed, Cancelled | | Not shown |

A course page's main button follows its earliest batch that is taking applications.

## Courses

- **Basics:** name, course card and colours. One course can be the flagship.
- **Offline and online:** weeks, timetable and who it suits. The course length is written from this.
- **Course page:** the sections of the page. Add, reorder or remove them. With no sections, the course is listed but has no page.
- **Applications:** only for a course with its own form or fee note. Otherwise Site settings applies.
- **Search:** only to override what Google shows.

To take a course down, choose **Unpublish** from the arrow beside Publish.

## Banners

- **Announcement bar:** the strip at the top of every page.
- **Home page promo:** the wide block on the home page.

The form shows only what the button you chose needs. The preview appears once the required fields are filled in.

Set a "go live" and "expiry" time to schedule one. If several are live, the highest priority shows. A banner that asks people to apply comes down by itself when that course stops taking applications.

## Live details

Type these in course, banner and fee text, and the website fills them in: `{batch}`, `{start_date}`, `{start_date_short}`, `{last_day}`, `{seats}`, `{phone}`. They follow the course's next batch. If offline and online have different dates or seats, the batch cards show each one.

## Jobs

A job leaves the website and Google after its **last day to apply**. Extend the date to keep it up. Choose **Always remote** only when the job stays fully remote.

## Blog

Blog → Add blog post. Fill in the title, summary and post, then Publish.

- **Post:** leave an empty line between paragraphs. `## ` starts a heading, `- ` a bullet, `1. ` a numbered list and `> ` a quote. Write `**bold**` and `[link text](https://example.com)`.
- **Upload a cover image:** choose or upload an image from the library. Without one, the card shows the title's first letter.
- **Author profile link:** where clicking the author's name goes. Leave it empty to show the name as plain text.
- **Date shown:** what readers see, and the order of the posts. It doesn't delay a post. To publish later, set a "go live" time.

## Site settings

Phone, WhatsApp, emails, address, social links and the application, waitlist and Circle forms. Each is typed once and used everywhere.

## Who can do what

| Role | Can change |
| --- | --- |
| Marketing | Courses, blog, banners, site settings. Can view batches |
| Admissions | Batches. Can view courses |
| Hiring | Jobs, departments, offices |
| Owner | Everything, including people: Settings → Users |
