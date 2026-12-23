import type { Metadata } from "next";
import Link from "@/components/site/SmartLink";
import { notFound } from "next/navigation";
import { ArrowUpRight, Bell } from "lucide-react";
import { PageShell, PageHero, Section, Split, H2, CtaBand, ButtonLink } from "@/components/site/Page";
import CourseJumpNav from "@/components/site/CourseJumpNav";
import { getCourses, getSite } from "@/lib/content";
import { community } from "@/lib/siteContent";
import { pageMeta } from "@/lib/seo";
import FdeComparison from "@/components/site/FdeComparison";
import { fdeComparison } from "@/lib/fdeComparison";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getSite();
  return pageMeta(t({
    title: "Forward Deployed Engineer, Full-Stack & DevOps Courses",
    description:
      "Online and offline courses from Summate Learning in Kochi, Kerala. Start with the flagship Forward Deployed Engineer program, or take the Full-Stack Developer or DevOps Engineer course on its own. {batch} starts {start_date}.",
    path: "/courses",
  }));
}

export const revalidate = 300;

export default async function CoursesPage() {
  const [{ t, feeDetailsUrl }, courses] = await Promise.all([getSite(), getCourses()]);
  const featured = courses.find((c) => c.flagship) ?? courses.find((c) => c.status === "open") ?? courses[0];
  if (!featured) notFound();
  const enrolling = courses.filter((c) => c.status === "open" && c.slug !== featured.slug);
  const upcoming = courses.filter((c) => c.status !== "open");
  const seats = featured.batch ? `${featured.batch.seats} seats per batch` : "Limited seats";
  const jumpItems = [featured, ...enrolling, ...upcoming].map((c) => ({
    id: `course-${c.slug}`,
    label: c.shortTitle ?? c.title,
  }));

  return (
    <PageShell>
      <PageHero
        crumbs={[{ label: "Courses" }]}
        title="Courses built around what you'll do next."
        lede="Every Summate course pairs live teaching with practice, projects and feedback, so what you learn turns into something you can use. Start with our flagship Forward Deployed Engineer program, or take a single course on its own."
      />

      <CourseJumpNav items={jumpItems} applyHref={featured.apply.href} applyLabel={featured.apply.open ? undefined : "Enquire"} label="Courses" />

      {/* Featured course */}
      <Section>
        <article
          id={`course-${featured.slug}`}
          className="relative isolate scroll-mt-[128px] overflow-hidden rounded-[32px] bg-[#0F2A31] text-white"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10"
            style={{
              background:
                "radial-gradient(800px 400px at 100% 0%, rgba(159, 222, 175,.45), transparent 60%), radial-gradient(600px 400px at 0% 100%, rgba(28, 94, 110,.55), transparent 60%)",
            }}
          />
          <div className="grid gap-10 p-8 sm:p-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16 lg:p-16">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-[13px] font-semibold text-white ring-1 ring-inset ring-white/15">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#9FDEAF]" />
                {featured.apply.open ? t("Flagship program · Now enrolling for {batch}") : "Flagship program"}
              </p>
              <h2 className="mt-6 max-w-[16ch] font-display text-[36px] font-bold leading-[1.04] tracking-[-0.035em] sm:text-[52px]">
                {featured.title}
              </h2>
              <p className="mt-5 max-w-[52ch] text-[17px] leading-[1.7] text-slate-300">{featured.tagline}</p>
              <div className="mt-9 flex flex-wrap gap-3">
                <ButtonLink href={`/courses/${featured.slug}`} variant="light">
                  View the course
                </ButtonLink>
                <Link
                  href={featured.apply.href}
                  className="inline-flex h-12 items-center rounded-full border border-white/25 px-6 text-[15px] font-semibold text-white transition-colors hover:border-white hover:text-white"
                >
                  {featured.apply.open ? "Apply for FDE" : featured.apply.label}
                </Link>
              </div>
              <a
                href={feeDetailsUrl(`the ${featured.title} program`)}
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-flex min-h-11 items-center text-[15px] font-semibold text-[#9FDEAF] hover:text-white"
              >
                Get fee details · Early-bird offer and instalments available →
              </a>
            </div>

            <div className="flex flex-col justify-end gap-8">
              <dl className="divide-y divide-white/10 overflow-hidden rounded-2xl bg-[#0F2A31]/60 backdrop-blur">
                {[
                  { k: "Duration", v: featured.duration },
                  { k: "Format", v: featured.format },
                  { k: "Starts", v: featured.batch?.startLabel ?? "To be announced" },
                  {
                    k: "Seats",
                    v: seats,
                  },
                ].map((m) => (
                  <div key={m.k} className="flex items-baseline justify-between gap-5 px-4 py-3.5">
                    <dt className="text-[12px] font-medium text-slate-500">{m.k}</dt>
                    <dd className="text-right text-[15px] font-semibold text-white">{m.v}</dd>
                  </div>
                ))}
              </dl>
              <div>
                <p className="text-[13px] font-medium text-slate-500">What you&apos;ll work with</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {featured.skills.map((s) => (
                    <li key={s} className="rounded-full border border-white/15 px-3 py-1.5 text-[13px] font-medium text-slate-200">
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </article>
      </Section>

      {/* FDE against the single courses */}
      <Section tone="mist">
        <H2 className="max-w-[24ch]">{fdeComparison.title}</H2>
        <p className="mt-4 max-w-[62ch] text-[17px] leading-[1.7] text-slate-600">{fdeComparison.lede}</p>
        <div className="mt-10">
          <FdeComparison showProgramLink />
        </div>
      </Section>

      {/* Also enrolling */}
      {enrolling.length > 0 && (
        <Section>
          <Split
            title="Prefer a shorter start?"
            lede="Full-Stack and DevOps are each complete on their own. You can upgrade to FDE by week 10 and pay only the difference."
          >
            <ul className="space-y-4">
              {enrolling.map((c) => (
                <li
                  key={c.slug}
                  id={`course-${c.slug}`}
                  className="relative scroll-mt-[128px] overflow-hidden rounded-3xl border border-slate-200 bg-white p-7 pl-9 sm:p-8 sm:pl-10"
                >
                  <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1.5" style={{ background: c.accent }} />
                  <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                    <p className="text-[13px] font-semibold text-[#1C5E6E]">{c.category}</p>
                    <p className="text-[13px] font-medium text-slate-500">
                      {c.duration}, {c.format.toLowerCase()} · {c.batch ? `Starts ${c.batch.startLabel}` : "Next batch to be announced"}
                    </p>
                  </div>
                  <h3 className="mt-2 font-display text-2xl font-bold tracking-[-0.02em] text-[#1C5E6E]">{c.title}</h3>
                  <p className="mt-2 max-w-[60ch] text-[15px] leading-[1.65] text-slate-600">{c.tagline}</p>
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                    <ul className="flex flex-wrap gap-2">
                      {c.skills.map((s) => (
                        <li key={s} className="rounded-full bg-slate-100 px-3 py-1 text-[13px] font-medium text-slate-600">
                          {s}
                        </li>
                      ))}
                    </ul>
                    <div className="ml-auto flex flex-wrap items-center gap-3">
                      {c.hasPage && (
                      <Link
                        href={`/courses/${c.slug}`}
                        className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#1C5E6E] hover:text-[#14454F]"
                      >
                        View the course
                        <ArrowUpRight size={15} aria-hidden="true" />
                      </Link>
                      )}
                      <a
                        href={feeDetailsUrl(`the ${c.title} course`)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-11 items-center text-sm font-semibold text-[#1C5E6E] hover:text-[#14454F]"
                      >
                        Get fee details
                      </a>
                      <Link
                        href={c.apply.href}
                        className="inline-flex min-h-11 items-center rounded-full bg-[#F2A93B] px-4 text-sm font-bold text-[#0F2A31] transition-colors hover:bg-[#D98A1F]"
                      >
                        {c.apply.open ? "Apply now" : c.apply.label}
                      </Link>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </Split>
        </Section>
      )}

      {/* Upcoming */}
      {upcoming.length > 0 && (
        <Section>
          <Split
            title="Coming next"
            lede="These pathways are in development. Durations are indicative and will be confirmed before each launch."
          >
            <ul className="space-y-4">
              {upcoming.map((c) => (
                <li
                  key={c.slug}
                  id={`course-${c.slug}`}
                  className="relative scroll-mt-[128px] overflow-hidden rounded-3xl border border-slate-200 bg-white p-7 pl-9 sm:p-8 sm:pl-10"
                >
                  <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1.5" style={{ background: c.accent }} />
                  <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                    <p className="text-[13px] font-semibold text-[#1C5E6E]">{c.category}</p>
                    <p className="text-[13px] font-medium text-slate-500">
                      {c.duration}, {c.format.toLowerCase()}
                    </p>
                  </div>
                  <h3 className="mt-2 font-display text-2xl font-bold tracking-[-0.02em] text-[#1C5E6E]">{c.title}</h3>
                  <p className="mt-2 max-w-[60ch] text-[15px] leading-[1.65] text-slate-600">{c.tagline}</p>
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                    <ul className="flex flex-wrap gap-2">
                      {c.skills.map((s) => (
                        <li key={s} className="rounded-full bg-slate-100 px-3 py-1 text-[13px] font-medium text-slate-600">
                          {s}
                        </li>
                      ))}
                    </ul>
                    <Link
                      href="/contact?topic=course-updates"
                      className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#1C5E6E] hover:text-[#14454F]"
                    >
                      <Bell size={15} aria-hidden="true" />
                      Get notified
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          </Split>
        </Section>
      )}

      {/* How every course works */}
      <Section>
        <H2 className="max-w-[20ch]">What every Summate course includes</H2>
        <dl className="mt-12 grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {community.items.map((item) => (
            <div key={item.title} className="border-t-2 border-[#0F2A31] pt-5">
              <dt className="font-display text-lg font-bold tracking-[-0.01em] text-[#1C5E6E]">{item.title}</dt>
              <dd className="mt-2 text-[15px] leading-[1.65] text-slate-600">{item.body}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-12 text-[15px] text-slate-600">
          After the course, learners join the{" "}
          <Link href="/circle" className="inline-flex items-center gap-1 font-semibold">
            Summate Circle
            <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
          , our community of learners, graduates and mentors.
        </p>
      </Section>

      <CtaBand
        title="Not sure which course is right for you?"
        body="Tell us where you are and what you want to do next. We'll help you work out whether Summate is a good fit."
        primary={{ label: "Talk to us", href: "/contact?topic=course" }}
        secondary={{ label: "Read the FAQ", href: "/faq" }}
      />
    </PageShell>
  );
}
