import Link from "@/components/site/SmartLink";
import { ArrowRight, Check, MessageCircle } from "lucide-react";
import { PageShell, PageHero, Section, Split, H2, CtaBand, ButtonLink } from "@/components/site/Page";
import CourseJumpNav from "@/components/site/CourseJumpNav";
import FdeComparison from "@/components/site/FdeComparison";
import PlacementBlock from "@/components/site/PlacementBlock";
import { JsonLd } from "@/components/seo/JsonLd";
import { getSite, type Batch, type CoursePage } from "@/lib/content";
import { batchBenefits } from "@/lib/siteContent";
import { SITE_URL } from "@/lib/seo";

const phaseColors = ["#1C5E6E", "#9FDEAF", "#F2A93B", "#24707F"];

const FDE_HREF = "/courses/ai-augmented-forward-deployed-engineer";

/** When classes start: one line if every batch starts together, one per mode if not. */
function startRows(course: CoursePage) {
  const planned = course.deliveries.flatMap((d) => (d.batch ? [d.batch] : []));
  if (!planned.length) return [{ label: "Next batch", value: "To be announced" }];
  const together = planned.every((b) => b.name === planned[0].name && b.startDate === planned[0].startDate);
  if (together) return [{ label: `${planned[0].name} starts`, value: planned[0].startLabel }];
  return planned.map((b) => ({ label: `${b.name}, ${b.mode}`, value: b.startLabel }));
}

function seats(course: CoursePage) {
  const planned = course.deliveries.flatMap((d) => (d.batch ? [d.batch] : []));
  if (!planned.length) return "Limited seats";
  if (planned.every((b) => b.seats === planned[0].seats)) return `${planned[0].seats} seats per batch`;
  return planned.map((b) => `${b.seats} seats ${b.mode}`).join(", ");
}

function batchNote(batch: Batch) {
  if (batch.status === "open") return `${batch.seats} seats. Last day to apply: ${batch.lastDayLabel}.`;
  return batch.status === "full" ? "This batch is full." : `${batch.statusLabel}.`;
}

/** The course page. The CMS preview draws an unpublished draft with this same view. */
export default async function CourseView({ course }: { course: CoursePage }) {
  const { site, founding, whatsappUrl, feeDetailsUrl } = await getSite();
  const { batch, apply } = course;
  const detail = course.detail ?? {};
  const seatsLine = seats(course);
  const applyLabel = course.flagship && apply.open ? "Apply for FDE" : apply.label;
  const facts = [
    { label: "Duration", value: course.duration },
    { label: "Mode", value: course.deliveries.map((d) => (d.mode === "offline" ? "Offline (Kochi)" : "Online")).join(" · ") },
    ...startRows(course),
  ];

  const flow = detail.flow;

  const courseSchema = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.title,
    description: course.seo.description,
    url: `${SITE_URL}/courses/${course.slug}`,
    ...(course.flagship
      ? { alternateName: ["FDE course", "Forward Deployed Engineer program"] }
      : {}),
    keywords: course.skills.join(", "),
    provider: {
      "@type": "EducationalOrganization",
      name: "Summate Learning",
      sameAs: SITE_URL,
    },
    hasCourseInstance: course.deliveries.map((d) => ({
      "@type": "CourseInstance",
      courseMode: d.mode === "offline" ? "Onsite" : "Online",
      courseWorkload: `P${d.weeks}W`,
      ...(d.batch ? { startDate: d.batch.startDate, endDate: d.batch.endDate ?? undefined } : {}),
      ...(d.mode === "offline"
        ? {
            location: {
              "@type": "Place",
              name: `${site.name}, Kochi`,
              address: {
                "@type": "PostalAddress",
                streetAddress: site.postal.street,
                addressLocality: site.postal.city,
                addressRegion: site.postal.state,
                postalCode: site.postal.postalCode,
                addressCountry: "IN",
              },
            },
          }
        : {}),
    })),
    teaches: course.skills,
  };

  return (
    <PageShell>
      <JsonLd data={courseSchema} />
      <PageHero
        crumbs={[{ label: "Courses", href: "/courses" }, { label: course.title }]}
        title={course.title}
        lede={course.lede}
        aside={
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_24px_60px_rgba(15, 42, 49,0.06)]">
            <dl className="divide-y divide-slate-100">
              {facts.map((m) => (
                <div key={m.label} className="flex items-baseline justify-between gap-4 py-4 first:pt-0 last:pb-0">
                  <dt className="text-[13px] font-medium text-slate-500">{m.label}</dt>
                  <dd className="text-right text-[15px] font-semibold text-[#0F2A31]">{m.value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 border-t border-slate-100 pt-5 text-[14px] leading-[1.6] text-slate-600">
              {founding ? "Founding batch" : batch?.name ?? "Every batch"}: {seatsLine}, so every learner gets attention and feedback.
            </p>
            <ButtonLink href={apply.href} className="mt-5 w-full justify-center">
              {applyLabel}
            </ButtonLink>
            <a
              href={whatsappUrl(`Hi Summate, I have a question about the ${course.title} course.`)}
              target="_blank"
              rel="noreferrer"
              className="mt-3 flex min-h-11 items-center justify-center gap-2 text-[14px] font-semibold text-[#1C5E6E] transition-colors hover:text-[#0F2A31]"
            >
              <MessageCircle size={15} strokeWidth={2} aria-hidden="true" />
              Ask a question on WhatsApp
            </a>
            <a
              href={feeDetailsUrl(`the ${course.title} course`)}
              target="_blank"
              rel="noreferrer"
              className="flex min-h-11 items-center justify-center text-[14px] font-semibold text-[#1C5E6E] transition-colors hover:text-[#0F2A31]"
            >
              Get fee details
            </a>
          </div>
        }
      >
        <div className="flex flex-wrap items-center gap-3">
          {course.flagship && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F2A93B] px-3 py-1 text-[12px] font-bold uppercase tracking-[0.06em] text-[#0F2A31]">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#0F2A31]" />
              Flagship program
            </span>
          )}
          {course.alt && <p className="text-[15px] font-semibold text-[#1C5E6E]">{course.alt}</p>}
        </div>
      </PageHero>

      <CourseJumpNav
        items={[
          ...(detail.role ? [{ id: "role", label: "The FDE role" }] : []),
          ...(detail.glance || detail.outcomes ? [{ id: "overview", label: "Overview" }] : []),
          { id: "batches", label: "Batches" },
          ...(detail.phases || detail.syllabus ? [{ id: "curriculum", label: "Curriculum" }] : []),
          ...(detail.week ? [{ id: "week", label: "A typical week" }] : []),
          ...(course.flagship ? [{ id: "compare", label: "FDE vs single courses" }] : []),
          ...(detail.tools ? [{ id: "tools", label: "Tools" }] : []),
          ...(detail.steps ? [{ id: "how-it-works", label: "How it works" }] : []),
          { id: "placement", label: "Placement" },
          ...(detail.faqs ? [{ id: "faq", label: "FAQ" }] : []),
        ]}
        applyHref={apply.href}
        applyLabel={apply.open ? undefined : "Enquire"}
        label="On this course"
      />

      {/* FDE: the role in plain words, and the jobs it leads to */}
      {detail.role && (
        <Section tone="mist" id="role" className="scroll-mt-[128px]">
          <Split title={detail.role.title}>
            <p className="max-w-[62ch] text-[19px] leading-[1.65] text-[#0F2A31]">{detail.role.body}</p>
            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl border border-[#9FDEAF] bg-white p-7 ring-2 ring-[#9FDEAF]/40">
                <h3 className="font-display text-lg font-bold tracking-[-0.01em] text-[#1C5E6E]">Roles you can apply for after the course</h3>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {detail.role.roles.map((r) => (
                    <li key={r} className="rounded-full bg-[#E9F4EF] px-3 py-1.5 text-[14px] font-medium text-[#0F2A31]">
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-3xl border border-slate-200 bg-white p-7">
                <h3 className="font-display text-lg font-bold tracking-[-0.01em] text-[#1C5E6E]">Where it can lead with experience</h3>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {detail.role.later.map((r) => (
                    <li key={r} className="rounded-full bg-slate-100 px-3 py-1.5 text-[14px] font-medium text-slate-700">
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            {detail.role.note && <p className="mt-6 max-w-[62ch] text-[15px] leading-[1.65] text-slate-600">{detail.role.note}</p>}
          </Split>
        </Section>
      )}

      {/* Single courses: the case for FDE, near the top */}
      {detail.upsell && (
        <Section className="!pb-0">
          <aside className="rounded-3xl border border-[#F2A93B]/50 bg-[#FEF6E8] p-7 sm:p-9">
            <div className="flex flex-wrap items-start justify-between gap-6">
              <div className="max-w-[64ch]">
                <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-[#0F2A31]">{detail.upsell.title}</h2>
                <ul className="mt-5 space-y-3">
                  {detail.upsell.points.map((pt) => (
                    <li key={pt} className="flex gap-3 text-[15px] leading-[1.6] text-slate-700">
                      <Check size={18} strokeWidth={2.4} aria-hidden="true" className="mt-0.5 shrink-0 text-[#1C5E6E]" />
                      {pt}
                    </li>
                  ))}
                </ul>
              </div>
              <ButtonLink href={FDE_HREF} variant="secondary" className="shrink-0">
                See the FDE program
                <ArrowRight size={16} aria-hidden="true" />
              </ButtonLink>
            </div>
          </aside>
        </Section>
      )}

      {/* Overview */}
      {(detail.glance || detail.outcomes) && (
      <Section id="overview" className="scroll-mt-[128px]">
        <Split title="The course at a glance">
          {detail.glance && <p className="max-w-[62ch] text-[19px] leading-[1.65] text-[#0F2A31]">{detail.glance}</p>}
          {detail.outcomes && (
            <>
          <h3 className="mt-12 font-display text-xl font-bold tracking-[-0.01em] text-[#1C5E6E]">What you&apos;ll leave with</h3>
          <ul className="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-2">
            {detail.outcomes.map((c) => (
              <li key={c} className="flex gap-3 text-[16px] leading-[1.55] text-slate-700">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E9F4EF] text-[#1C5E6E]">
                  <Check size={14} strokeWidth={2.6} aria-hidden="true" />
                </span>
                {c}
              </li>
            ))}
          </ul>
            </>
          )}
        </Split>
      </Section>
      )}

      {/* Batches */}
      <Section tone="mist" id="batches" className="scroll-mt-[128px]">
        <Split title="Choose your batch" lede={course.batchesIntro}>
          <div className="grid gap-4 sm:grid-cols-2">
            {course.deliveries.map((b) => (
              <div
                key={b.tag}
                className={`rounded-3xl border p-7 ${
                  b.highlight ? "border-[#9FDEAF] bg-white ring-2 ring-[#9FDEAF]/40" : "border-slate-200 bg-white"
                }`}
              >
                <p className="text-[13px] font-bold uppercase tracking-[0.08em] text-[#1C5E6E]">{b.tag}</p>
                <h3 className="mt-2 font-display text-2xl font-bold tracking-[-0.02em] text-[#1C5E6E]">{b.title}</h3>
                <p className="mt-3 text-[15px] leading-[1.55] text-slate-600">
                  {b.batch ? (
                    <>
                      <span className="block font-semibold text-[#0F2A31]">
                        {b.batch.name} starts {b.batch.startLabel}
                      </span>
                      {batchNote(b.batch)}
                    </>
                  ) : (
                    "The next batch will be announced soon."
                  )}
                </p>
                <ul className="mt-5 space-y-2.5 border-t border-slate-100 pt-5">
                  {b.points.map((p) => (
                    <li key={p} className="flex gap-2.5 text-[15px] leading-[1.55] text-slate-700">
                      <span aria-hidden="true" className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#1C5E6E]" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          {course.batchesNote && <p className="mt-4 text-[14px] text-slate-500">{course.batchesNote}</p>}

          <div className="mt-6 flex flex-col gap-4 rounded-3xl border border-[#F2A93B]/50 bg-[#FEF6E8] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
            <div>
              <p className="font-display text-lg font-bold text-[#0F2A31]">{batch ? `Fees for ${batch.name}` : "Fees"}</p>
              <p className="mt-1 text-[15px] leading-[1.6] text-slate-700">
                {course.feeNote} {seatsLine}.
              </p>
            </div>
            <a
              href={feeDetailsUrl(`the ${course.title} course`)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-[#F2A93B] px-6 text-[15px] font-semibold text-[#0F2A31] transition-colors hover:bg-[#D98A1F]"
            >
              <MessageCircle size={16} strokeWidth={2} aria-hidden="true" />
              Get fee details
            </a>
          </div>
        </Split>
      </Section>

      {/* FDE: honest guidance for freshers */}
      {detail.freshers && (
        <Section>
          <Split title={detail.freshers.title} lede={detail.freshers.intro}>
            <div className="space-y-5 text-[16px] leading-[1.65] text-slate-700">
              <p>{detail.freshers.roles}</p>
              <p>{detail.freshers.edge}</p>
            </div>
            <h3 className="mt-10 font-display text-lg font-bold tracking-[-0.01em] text-[#1C5E6E]">Your path</h3>
            <ol className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-stretch">
              {detail.freshers.path.map((step, i) => (
                <li key={step} className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
                  <span
                    className={`flex-1 rounded-2xl border p-5 text-[15px] font-semibold ${
                      i === detail.freshers!.path.length - 1
                        ? "border-[#0F2A31] bg-[#0F2A31] text-white"
                        : "border-slate-200 bg-white text-[#0F2A31]"
                    }`}
                  >
                    {step}
                  </span>
                  {i < detail.freshers!.path.length - 1 && (
                    <ArrowRight size={20} aria-hidden="true" className="mx-auto shrink-0 rotate-90 text-[#1C5E6E] sm:rotate-0" />
                  )}
                </li>
              ))}
            </ol>
          </Split>
        </Section>
      )}

      {/* On its own / part of FDE */}
      {flow && (
        <Section>
          <Split title={flow.title} lede={flow.lede}>
            <ol className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-stretch">
              {flow.blocks.map((block, i) => (
                <li key={block.title} className="flex flex-1 basis-[150px] flex-col gap-3 lg:flex-row lg:items-stretch">
                  <div
                    className={`flex-1 rounded-2xl border p-5 ${
                      block.total
                        ? "border-[#0F2A31] bg-[#0F2A31] text-white"
                        : block.here
                          ? "border-[#1C5E6E] bg-white ring-2 ring-[#9FDEAF]/50"
                          : "border-slate-200 bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p
                        className={`text-[12px] font-bold uppercase tracking-[0.08em] ${
                          block.total ? "text-[#9FDEAF]" : "text-[#1C5E6E]"
                        }`}
                      >
                        {block.weeks}
                      </p>
                      {block.here && !block.total && (
                        <span className="rounded-full bg-[#1C5E6E] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-white">
                          You are here
                        </span>
                      )}
                      {block.solo && !block.here && (
                        <span className="rounded-full bg-[#E9F4EF] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-[#1C5E6E]">
                          Also on its own
                        </span>
                      )}
                    </div>
                    <h3 className={`mt-2 font-display text-[17px] font-bold tracking-[-0.01em] ${block.total ? "text-white" : "text-[#1C5E6E]"}`}>
                      {block.title}
                    </h3>
                    <p className={`mt-1 text-[14px] leading-[1.55] ${block.total ? "text-slate-300" : "text-slate-600"}`}>
                      {block.body}
                    </p>
                  </div>
                  {i < flow.blocks.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="flex items-center justify-center font-display text-2xl font-bold text-[#1C5E6E] lg:w-4"
                    >
                      {flow.blocks[i + 1].total ? "=" : "+"}
                    </span>
                  )}
                </li>
              ))}
            </ol>
            <ul className="mt-8 space-y-3">
              {flow.notes.map((note) => (
                <li key={note} className="flex gap-3 text-[15px] leading-[1.6] text-slate-700">
                  <Check size={18} strokeWidth={2.4} aria-hidden="true" className="mt-0.5 shrink-0 text-[#1C5E6E]" />
                  {note}
                </li>
              ))}
            </ul>
          </Split>
        </Section>
      )}

      {/* Curriculum */}
      {(detail.phases || detail.syllabus) && (
      <Section tone="mist" id="curriculum" className="scroll-mt-[128px]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <H2>{detail.phases?.title ?? "Curriculum"}</H2>
          <p className="text-[14px] text-slate-500">Indicative outline. The final curriculum is confirmed before the batch starts.</p>
        </div>
        {detail.phases && <p className="mt-4 max-w-[62ch] text-[17px] leading-[1.7] text-slate-600">{detail.phases.lede}</p>}
        <ol className="mt-12 grid gap-4 lg:grid-cols-4">
          {detail.phases?.items.map((phase, i) => {
            const color = phaseColors[i % phaseColors.length];
            return (
              <li key={phase.name} className="relative flex flex-col rounded-3xl border border-slate-200 bg-white p-7">
                <div className="flex items-center justify-between gap-3">
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display text-base font-bold text-white"
                    style={{ background: color }}
                  >
                    {i + 1}
                  </span>
                  <span className="text-right text-[13px] font-semibold text-slate-500">{phase.weeks}</span>
                </div>
                <h3 className="mt-6 font-display text-xl font-bold tracking-[-0.02em] text-[#1C5E6E]">{phase.name}</h3>
                <p className="mt-2 text-[15px] leading-[1.6] text-slate-600">{phase.summary}</p>
                <ul className="mt-5 space-y-2.5 border-t border-slate-100 pt-5">
                  {phase.points.map((p) => (
                    <li key={p} className="flex gap-2.5 text-[14px] leading-[1.55] text-slate-700">
                      <span aria-hidden="true" className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: color }} />
                      {p}
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ol>

        {detail.syllabus && (
        <details className="mt-10 rounded-3xl border border-slate-200 bg-white">
          <summary className="cursor-pointer px-6 py-5 font-display text-lg font-bold text-[#1C5E6E]">
            See the full week-by-week syllabus
          </summary>
          <div className="overflow-x-auto px-6 pb-6">
            <table className="w-full min-w-[720px] border-collapse text-left text-[15px]">
              <thead>
                <tr className="bg-[#F4FAF7]">
                  {detail.syllabus.headers.map((h) => (
                    <th key={h} scope="col" className="px-4 py-3 font-semibold text-[#1C5E6E]">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {detail.syllabus.rows.map((row) => (
                  <tr key={row[0]} className="border-t border-slate-200 align-top">
                    {row.map((cell, i) => (
                      <td
                        key={`${row[0]}-${i}`}
                        className={i === 0 ? "px-4 py-3 font-semibold text-[#1C5E6E]" : "px-4 py-3 text-slate-600"}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-4 text-[14px] text-slate-500">The syllabus is indicative and will be confirmed before the batch starts.</p>
          </div>
        </details>
        )}

        {!course.flagship && (
          <p className="mt-6 text-[16px] font-medium text-[#0F2A31]">
            FDE learners also cover AI Engineering and deliver a project to a real client.{" "}
            <Link href={FDE_HREF} className="font-semibold">
              See the FDE program
            </Link>
          </p>
        )}
      </Section>
      )}

      {/* Typical week */}
      {detail.week && (
      <Section id="week" className="scroll-mt-[128px]">
        <H2>A typical week</H2>
        {detail.week.map((group) => (
          <div key={group.mode} className="mt-10">
            <p className="text-[13px] font-bold uppercase tracking-[0.08em] text-[#1C5E6E]">{group.mode}</p>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {group.items.map((w) => (
                <div key={w.title} className="rounded-3xl border border-slate-200 bg-white p-7">
                  <h3 className="font-display text-lg font-bold tracking-[-0.01em] text-[#1C5E6E]">{w.title}</h3>
                  <p className="mt-2 text-[15px] leading-[1.6] text-slate-600">{w.body}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </Section>
      )}

      {/* FDE against the single courses */}
      {course.flagship && (
        <Section id="compare" className="scroll-mt-[128px]">
          <H2 className="max-w-[24ch]">FDE or a single course?</H2>
          <p className="mt-4 max-w-[62ch] text-[17px] leading-[1.7] text-slate-600">
            FDE covers Full-Stack and DevOps side by side, then adds AI Engineering, Business Analysis and a real
            client project, in less time than taking the two courses one after the other.
          </p>
          <div className="mt-10">
            <FdeComparison />
          </div>
        </Section>
      )}

      {/* Comparison */}
      {detail.comparison && (
      <Section tone="mist">
        <H2 className="max-w-[24ch]">How this course is different</H2>
        <div className="mt-10 overflow-x-auto rounded-3xl border border-slate-200 bg-white">
          <table className="w-full min-w-[640px] border-collapse text-left text-[15px]">
            <thead>
              <tr className="bg-[#F4FAF7]">
                <th scope="col" className="w-[18%] px-6 py-4 font-semibold text-slate-500">Area</th>
                <th scope="col" className="w-[41%] px-6 py-4 font-semibold text-slate-500">Typical courses</th>
                <th scope="col" className="w-[41%] bg-[#0F2A31] px-6 py-4 font-semibold text-white">At Summate</th>
              </tr>
            </thead>
            <tbody>
              {detail.comparison.map((row) => (
                <tr key={row.area} className="border-t border-slate-200 align-top">
                  <th scope="row" className="px-6 py-5 font-display font-bold text-[#1C5E6E]">{row.area}</th>
                  <td className="px-6 py-5 text-slate-500">{row.traditional}</td>
                  <td className="bg-[#E9F4EF] px-6 py-5 font-medium text-[#0F2A31]">{row.batch}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
      )}

      {/* Tools */}
      {detail.tools && (
      <Section id="tools" className="scroll-mt-[128px]">
        <Split title="Tools you'll use" lede="Indicative stack — the final toolset is confirmed before the batch starts.">
          <ul className="flex flex-wrap gap-3">
            {detail.tools.map((t) => (
              <li key={t} className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-[15px] font-semibold text-[#0F2A31]">
                {t}
              </li>
            ))}
          </ul>
        </Split>
      </Section>
      )}

      {/* How it works */}
      {detail.steps && (
      <Section tone="mist" id="how-it-works" className="scroll-mt-[128px]">
        <H2>How it works</H2>
        <ol className="mt-12 grid gap-10 md:grid-cols-5 md:gap-6">
          {detail.steps.map((s, i) => (
            <li key={s.title} className="relative">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[#0F2A31] font-display text-sm font-bold text-[#1C5E6E]">
                  {i + 1}
                </span>
                {i < detail.steps!.length - 1 && <span aria-hidden="true" className="hidden h-px flex-1 bg-slate-300 md:block" />}
              </div>
              <h3 className="mt-5 font-display text-lg font-bold tracking-[-0.01em] text-[#1C5E6E]">{s.title}</h3>
              <p className="mt-2 text-[15px] leading-[1.6] text-slate-600">{s.body}</p>
            </li>
          ))}
        </ol>
      </Section>
      )}

      {/* Placement support */}
      <Section id="placement" className="scroll-mt-[128px]">
        <PlacementBlock />
      </Section>

      {/* Why join the first batch */}
      {founding && (
      <Section tone="ink">
        <Split onDark title="Why join Batch 1" lede={batchBenefits.subtitle}>
          <ul className="divide-y divide-white/10 border-y border-white/10">
            {batchBenefits.items.map((b) => (
              <li key={b} className="flex gap-4 py-5 text-[17px] leading-[1.6] text-slate-200">
                <Check size={20} strokeWidth={2.4} aria-hidden="true" className="mt-0.5 shrink-0 text-[#9FDEAF]" />
                {b}
              </li>
            ))}
          </ul>
        </Split>
      </Section>
      )}

      {/* FAQ */}
      {detail.faqs && (
      <Section id="faq" className="scroll-mt-[128px]">
        <Split
          title="Questions about the course"
          lede={
            <>
              More answers on the <Link href="/faq" className="font-semibold">FAQ page</Link>.
            </>
          }
        >
          <div className="divide-y divide-slate-200 rounded-3xl border border-slate-200 bg-white">
            {detail.faqs.map((f) => (
              <details key={f.q} className="group px-6 py-5">
                <summary className="cursor-pointer font-display text-[17px] font-bold text-[#1C5E6E]">{f.q}</summary>
                <p className="mt-3 text-[15px] leading-[1.65] text-slate-600">{f.a}</p>
              </details>
            ))}
          </div>
        </Split>
      </Section>
      )}

      <CtaBand
        title="Your next chapter can start here."
        body={
          apply.open
            ? `Apply for ${founding ? "the founding batch" : batch?.name}. We review applications on a rolling basis and will get in touch with next steps.`
            : "Applications are closed right now. Leave your details and we will tell you when the next batch opens."
        }
        primary={{ label: applyLabel, href: apply.href }}
        secondary={{
          label: "Ask a question on WhatsApp",
          href: whatsappUrl(`Hi Summate, I have a question about the ${course.title} course.`),
        }}
      />
    </PageShell>
  );
}
