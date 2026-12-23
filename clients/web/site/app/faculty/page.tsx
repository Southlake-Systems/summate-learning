import type { Metadata } from "next";
import { BookOpenCheck, Briefcase, MessageSquareText, Globe2 } from "lucide-react";
import { PageShell, PageHero, Section, H2, Prose, PersonCard, CtaBand } from "@/components/site/Page";
import { faculty } from "@/lib/pageContent";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Faculty & Mentors",
  description: faculty.lede,
  path: "/faculty",
});

const expectIcons = [BookOpenCheck, Briefcase, MessageSquareText, Globe2];

export default function FacultyPage() {
  const namedPeople = faculty.people.filter((p) => p.name);

  return (
    <PageShell>
      <PageHero
        crumbs={[{ label: "About", href: "/about" }, { label: "Faculty & Mentors" }]}
        title={faculty.title}
        lede={faculty.lede}
      />

      <Section>
        <div className="grid gap-12 lg:grid-cols-12">
          <Prose className="text-[18px] lg:col-span-6">
            {faculty.body.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </Prose>
          <div className="lg:col-span-6">
            <h2 className="font-display text-xl font-bold tracking-[-0.01em] text-[#1C5E6E]">What you can expect</h2>
            <dl className="mt-6 grid gap-px overflow-hidden rounded-3xl border border-slate-200 bg-slate-200 sm:grid-cols-2">
              {faculty.expect.map((e, i) => {
                const I = expectIcons[i];
                return (
                  <div key={e.title} className="bg-white p-6">
                    <I size={22} strokeWidth={1.8} aria-hidden="true" className="text-[#1C5E6E]" />
                    <dt className="mt-4 font-display text-[17px] font-bold text-[#1C5E6E]">{e.title}</dt>
                    <dd className="mt-1.5 text-[15px] leading-[1.6] text-slate-600">{e.body}</dd>
                  </div>
                );
              })}
            </dl>
          </div>
        </div>
      </Section>

      {/* Only named people are shown; empty "To be announced" cards made the team look unready. */}
      {namedPeople.length > 0 && (
        <Section tone="mist">
          <H2>Our faculty &amp; mentors</H2>
          <ul className="mt-12 grid gap-5 md:grid-cols-3">
            {namedPeople.map((p) => (
              <li key={p.name}>
                <PersonCard {...p} />
              </li>
            ))}
          </ul>
        </Section>
      )}

      <CtaBand
        title={faculty.join.title}
        body={faculty.join.body}
        primary={faculty.join.cta}
        secondary={{ label: "Other roles at Summate", href: "/careers" }}
      />
    </PageShell>
  );
}
