import type { ReactNode } from "react";
import {
  ArrowRight,
  Briefcase,
  CalendarClock,
  IndianRupee,
  Check,
  Mail,
  MapPin,
  Sparkles,
} from "lucide-react";
import {
  PageShell,
  PageHero,
  Section,
  H2,
  CtaBand,
} from "@/components/site/Page";
import { HiringProcess, RoleLink } from "@/components/site/CareersHiring";
import { careers as careersStatic } from "@/lib/pageContent";
import { getJobs, getSite, type JobOpening } from "@/lib/content";

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="font-display text-[22px] font-bold tracking-[-0.02em] text-[#1C5E6E] sm:text-[24px]">
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

/** A job page. The CMS preview draws an unpublished draft with this same view. */
export default async function JobView({ role }: { role: JobOpening }) {
  const [{ site }, allRoles] = await Promise.all([getSite(), getJobs()]);
  const others = allRoles.filter((r) => r.slug !== role.slug);
  // Applications go straight to the careers inbox — no contact-form detour.
  const mailHref = `mailto:${site.careersEmail}?subject=${encodeURIComponent(role.subject)}`;
  const openApplicationHref = `mailto:${site.careersEmail}?subject=${encodeURIComponent("Application – Open application")}`;

  // JobPosting structured data — what lets Google Jobs list the role.
  const jobPosting = {
    "@context": "https://schema.org/",
    "@type": "JobPosting",
    title: role.title,
    description: [
      role.summary,
      `What you'll do: ${role.responsibilities.join(" ")}`,
      `What we're looking for: ${role.lookingFor.join(" ")}`,
    ].join("\n\n"),
    datePosted: role.postedOn,
    validThrough: `${role.closesOn}T23:59:59+05:30`,
    employmentType: role.employmentType,
    hiringOrganization: {
      "@type": "Organization",
      name: site.legalName,
      sameAs: "https://www.summatelearning.com",
      url: "https://www.summatelearning.com",
      logo: "https://www.summatelearning.com/icon.png",
    },
    ...(role.office
      ? {
          jobLocation: {
            "@type": "Place",
            address: {
              "@type": "PostalAddress",
              addressLocality: role.office.city,
              addressRegion: role.office.state,
              addressCountry: "IN",
            },
          },
        }
      : {}),
    ...(role.salary
      ? {
          baseSalary: {
            "@type": "MonetaryAmount",
            currency: "INR",
            value: { "@type": "QuantitativeValue", minValue: role.salary.min, maxValue: role.salary.max, unitText: "YEAR" },
          },
        }
      : {}),
    ...(role.remote
      ? {
          jobLocationType: "TELECOMMUTE",
          applicantLocationRequirements: { "@type": "Country", name: "India" },
        }
      : {}),
    directApply: true,
  };

  return (
    <PageShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jobPosting) }}
      />

      <PageHero
        crumbs={[
          { label: "About", href: "/about" },
          { label: "Careers", href: "/careers" },
          { label: role.title },
        ]}
        title={role.title}
        lede={role.summary}
      >
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-[14px] text-slate-600">
          <span className="inline-flex items-center gap-2">
            <MapPin size={15} strokeWidth={1.9} aria-hidden="true" className="text-[#1C5E6E]" />
            {role.location}
          </span>
          <span className="inline-flex items-center gap-2">
            <Briefcase size={15} strokeWidth={1.9} aria-hidden="true" className="text-[#1C5E6E]" />
            {role.employment}
          </span>
          <span className="inline-flex items-center gap-2">
            <CalendarClock size={15} strokeWidth={1.9} aria-hidden="true" className="text-[#1C5E6E]" />
            Joining {role.joining.toLowerCase()}
          </span>
          <span className="inline-flex items-center rounded-full bg-[#E9F4EF] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1C5E6E]">
            {role.area}
          </span>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
          <a
            href={mailHref}
            className="inline-flex h-12 items-center gap-2 rounded-full bg-[#F2A93B] px-6 text-[15px] font-semibold text-[#0F2A31] shadow-[0_8px_24px_rgba(242, 169, 59,0.28)] transition-colors duration-200 hover:bg-[#D98A1F]"
          >
            <Mail size={16} strokeWidth={2} aria-hidden="true" />
            Email your application
          </a>
          <span className="text-[13px] text-slate-500">
            Subject line: <span className="font-semibold text-[#0F2A31]">{role.subject}</span>
          </span>
        </div>
      </PageHero>

      <Section>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-8">
            <div className="space-y-12">
              <Block title="What you'll do">
                <ul className="grid gap-3">
                  {role.responsibilities.map((item) => (
                    <li key={item} className="flex gap-3 text-[16px] leading-[1.7] text-slate-700">
                      <ArrowRight
                        size={16}
                        strokeWidth={2.2}
                        aria-hidden="true"
                        className="mt-[7px] shrink-0 text-[#1C5E6E]"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </Block>

              <Block title="What we're looking for">
                <ul className="grid gap-3">
                  {role.lookingFor.map((item) => (
                    <li key={item} className="flex gap-3 text-[16px] leading-[1.7] text-slate-700">
                      <Check
                        size={16}
                        strokeWidth={2.4}
                        aria-hidden="true"
                        className="mt-[7px] shrink-0 text-[#1C5E6E]"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </Block>

              {role.niceToHave && role.niceToHave.length > 0 && (
                <Block title="Nice to have">
                  <ul className="grid gap-2">
                    {role.niceToHave.map((item) => (
                      <li key={item} className="flex gap-3 text-[16px] leading-[1.7] text-slate-600">
                        <Sparkles
                          size={15}
                          strokeWidth={1.9}
                          aria-hidden="true"
                          className="mt-[8px] shrink-0 text-[#A35F00]"
                        />
                        {item}
                      </li>
                    ))}
                  </ul>
                </Block>
              )}

              {role.competencies && role.competencies.length > 0 && (
                <Block title="Core technical competencies">
                  <ul className="flex flex-wrap gap-2">
                    {role.competencies.map((skill) => (
                      <li
                        key={skill}
                        className="rounded-full border border-slate-200 bg-[#F4FAF7] px-3.5 py-1.5 text-[13px] font-medium text-[#0F2A31]"
                      >
                        {skill}
                      </li>
                    ))}
                  </ul>
                </Block>
              )}

              <Block title="About Summate">
                <p className="max-w-[62ch] text-[16px] leading-[1.7] text-slate-600">{careersStatic.body[1]}</p>
                <p className="mt-3 max-w-[62ch] text-[16px] leading-[1.7] text-slate-600">
                  We are a small team building courses, tools and a community around practical
                  learning. {careersStatic.valuesNote}
                </p>
              </Block>
            </div>
          </div>

          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <div className="rounded-3xl border border-slate-200 bg-[#F4FAF7] p-7">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1C5E6E]">
                  Apply
                </p>
                <p className="mt-3 font-display text-[19px] font-bold leading-snug tracking-[-0.01em] text-[#1C5E6E]">
                  {role.title}
                </p>

                <a
                  href={mailHref}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#F2A93B] px-5 py-3 text-[15px] font-semibold text-[#0F2A31] shadow-[0_8px_24px_rgba(242, 169, 59,0.28)] transition-colors hover:bg-[#D98A1F]"
                >
                  <Mail size={16} strokeWidth={2} aria-hidden="true" />
                  Email your application
                </a>

                <p className="mt-4 text-[13px] leading-[1.6] text-slate-500">
                  Subject line:{" "}
                  <span className="font-semibold text-[#0F2A31]">{role.subject}</span>
                </p>

                <dl className="mt-6 space-y-2.5 border-t border-slate-200 pt-5 text-[13px]">
                  <div className="flex items-start gap-2.5">
                    <MapPin size={15} strokeWidth={1.9} aria-hidden="true" className="mt-0.5 shrink-0 text-[#1C5E6E]" />
                    <dt className="sr-only">Location</dt>
                    <dd className="text-slate-600">{role.location}</dd>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Briefcase size={15} strokeWidth={1.9} aria-hidden="true" className="mt-0.5 shrink-0 text-[#1C5E6E]" />
                    <dt className="sr-only">Employment</dt>
                    <dd className="text-slate-600">{role.employment}</dd>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CalendarClock size={15} strokeWidth={1.9} aria-hidden="true" className="mt-0.5 shrink-0 text-[#1C5E6E]" />
                    <dt className="sr-only">Joining</dt>
                    <dd className="text-slate-600">Joining {role.joining.toLowerCase()}</dd>
                  </div>
                  {role.salary && (
                    <div className="flex items-start gap-2.5">
                      <IndianRupee size={15} strokeWidth={1.9} aria-hidden="true" className="mt-0.5 shrink-0 text-[#1C5E6E]" />
                      <dt className="sr-only">Salary</dt>
                      <dd className="text-slate-600">{role.salary.label}</dd>
                    </div>
                  )}
                </dl>

                <p className="mt-5 rounded-2xl bg-white px-4 py-3 text-[13px] leading-[1.6] text-slate-500">
                  Apply by {role.closesLabel}. We reply to every application within a week.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </Section>

      <HiringProcess />

      {others.length > 0 && (
        <Section>
          <H2>Other open roles</H2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {others.map((other) => (
              <RoleLink
                key={other.slug}
                slug={other.slug}
                title={other.title}
                meta={`${other.area} · ${other.location}`}
              />
            ))}
          </div>
        </Section>
      )}

      <CtaBand
        title="Not quite the right fit?"
        body="Tell us what you would like to do at Summate and we will keep you in mind as the team grows."
        primary={{ label: "Send your profile", href: openApplicationHref }}
        secondary={{ label: "Back to careers", href: "/careers" }}
      />
    </PageShell>
  );
}
