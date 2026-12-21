import type { Metadata } from "next";
import Link from "@/components/site/SmartLink";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { PageShell, PageHero, Section } from "@/components/site/Page";
import { contactTopics } from "@/lib/pageContent";
import { getSite } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Contact Us",
  description:
    "Get in touch with Summate Learning in Kochi, Kerala about courses, the Summate Circle, teaching, careers or partnerships.",
  path: "/contact",
});

/** One prefilled WhatsApp message per contact topic, so the chat opens with context. */
const TOPIC_MESSAGES: Record<string, string> = {
  course: "Hi Summate, I'd like to know more about your courses and the next batch.",
  "course-updates": "Hi Summate, please let me know when the next courses open.",
  circle: "Hi Summate, I'd like to join the Summate Circle.",
  teach: "Hi Summate, I'd like to teach or mentor with you.",
  careers: "Hi Summate, I have a question about careers at Summate.",
  partnership: "Hi Summate, I'd like to talk about hiring or a partnership.",
  other: "Hi Summate, I have a question.",
};

export default async function ContactPage({ searchParams }: { searchParams: { topic?: string } }) {
  const { site, apply, whatsappUrl } = await getSite();
  const topic =
    contactTopics.find((t) => t.value === searchParams.topic) ??
    contactTopics.find((t) => t.value === "course") ??
    contactTopics[0];
  const message = TOPIC_MESSAGES[topic.value] ?? TOPIC_MESSAGES.other;

  return (
    <PageShell>
      <PageHero
        crumbs={[{ label: "Contact" }]}
        title="Talk to us."
        lede="Questions about a course, the Summate Circle, teaching with us or working here? Message us on WhatsApp and a counsellor will reply there."
      />

      <Section>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <h2 className="font-display text-[30px] font-bold tracking-[-0.03em] text-[#1C5E6E]">
              Chat with us on WhatsApp
            </h2>
            <p className="mt-4 max-w-[54ch] text-[17px] leading-[1.7] text-slate-600">
              WhatsApp is the fastest way to reach our counselling team. The button below opens a
              chat with your message already written, so you can send it in one tap.
            </p>

            <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#F4FAF7] px-3.5 py-1.5 text-[13px] font-semibold text-[#1C5E6E]">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#25D366]" />
              About: {topic.label}
            </p>

            <a
              href={whatsappUrl(message)}
              target="_blank"
              rel="noreferrer"
              className="mt-7 flex w-full items-center justify-between gap-4 rounded-[28px] bg-[#25D366] px-6 py-5 text-[#0F2A31] shadow-[0_18px_40px_rgba(37,211,102,0.22)] transition-transform duration-200 hover:-translate-y-0.5 sm:px-8"
            >
              <span className="flex items-center gap-3.5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/60">
                  <MessageCircle size={24} strokeWidth={2} aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-[16px] font-bold sm:text-[17px]">
                    Message us on WhatsApp
                  </span>
                  <span className="mt-0.5 block text-[13px] font-medium text-[#0F2A31]/70 sm:text-[14px]">
                    Opens WhatsApp with your message ready to send
                  </span>
                </span>
              </span>
              <span aria-hidden="true" className="text-xl font-bold">
                →
              </span>
            </a>

            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href={`tel:${site.phone.replace(/\s/g, "")}`}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-slate-300 px-5 text-[15px] font-semibold text-[#0F2A31] transition-colors hover:border-[#1C5E6E]"
              >
                <Phone size={16} aria-hidden="true" />
                Call {site.phone}
              </a>
              <a
                href={`mailto:${site.email}`}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-slate-300 px-5 text-[15px] font-semibold text-[#0F2A31] transition-colors hover:border-[#1C5E6E]"
              >
                <Mail size={16} aria-hidden="true" />
                {site.email}
              </a>
            </div>

            <p className="mt-6 max-w-[52ch] text-[14px] leading-[1.6] text-slate-500">
              If you would rather receive a call back, send your name and a good time to reach you on
              WhatsApp and our counselling team will call you.
            </p>
          </div>

          <aside className="space-y-8 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-[#F4FAF7] p-6">
              <div className="flex items-center gap-3">
                <MapPin size={19} aria-hidden="true" className="text-[#1C5E6E]" />
                <h2 className="font-display text-lg font-bold text-[#1C5E6E]">Registered office</h2>
              </div>
              <address className="mt-4 text-[15px] not-italic leading-[1.7] text-slate-600">
                {site.address.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </address>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.address.slice(1).join(" "))}`}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex min-h-11 items-center text-[14px] font-semibold"
              >
                Open in Google Maps
              </a>
            </div>

            <div className="rounded-2xl border border-slate-200 p-6">
              <h2 className="font-display text-lg font-bold text-[#1C5E6E]">Looking for something specific?</h2>
              <ul className="mt-3 space-y-2 text-[15px]">
                <li>
                  <Link href={apply.href} className="font-semibold">{apply.label}</Link>
                </li>
                <li>
                  <Link href="/faq" className="font-semibold">Read the FAQ</Link>
                </li>
                <li>
                  <Link href="/careers" className="font-semibold">See careers at Summate</Link>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </Section>
    </PageShell>
  );
}
