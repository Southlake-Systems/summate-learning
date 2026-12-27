import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import InternshipsPlacements, { placementSupportFaqs } from "@/components/site/InternshipsPlacements";
import { PageShell } from "@/components/site/Page";
import { getSite } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Internships & Placement Support",
  description:
    "Internship opportunities and dedicated placement support on every Summate course, in partnership with ellow Launchpad: resume and LinkedIn reviews, mock interviews, recruiter connections and a career manager.",
  path: "/placement",
});

export default async function PlacementPage() {
  const { apply, whatsappUrl } = await getSite();

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: placementSupportFaqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <PageShell>
      <JsonLd data={faqSchema} />
      <InternshipsPlacements
        applyHref={apply.href}
        applyLabel={apply.label}
        whatsappHref={whatsappUrl("Hi Summate, I have a question about internships and placement support.")}
      />
    </PageShell>
  );
}
