"use client";

import Choreography, { BackToTop, ScrollProgress } from "@/components/ui/Choreography";
import {
  Hero,
  // LogoMarquee,
  WhySummate,
  TrackCatalog,
  PersonaCards,
  ProgramSpotlight,
  BatchBenefits,
  ToolStrip,
  // StepPath,
  // FoundersNote,
  // MentorCards,
  FinalCta,
} from "@/components/marketing/sections";
import { AnnounceBar, PromoBanner } from "@/components/site/Banners";
import SiteNav from "@/components/SiteNav";
import PlacementBlock from "@/components/site/PlacementBlock";
import SiteFooter from "@/components/SiteFooter";

/**
 * Client-side homepage shell. Metadata lives in `app/page.tsx`, which stays a
 * server component; keeping the interactive sections here is what makes that
 * possible without hiding the page behind a loading screen.
 */
export default function HomeView() {
  return (
    <main>
      <Choreography ready />
      <ScrollProgress />
      <AnnounceBar />
      <SiteNav />
      <Hero />
      <WhySummate />
      <TrackCatalog />
      <PromoBanner />
      <PersonaCards />
      <ProgramSpotlight />
      <section id="placements" className="bg-[#F4FAF7] py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <PlacementBlock />
        </div>
      </section>
      <BatchBenefits />
      <ToolStrip />
      {/* <StepPath /> */}
      {/* <FoundersNote /> */}
      {/* <MentorCards /> */}
      <FinalCta />
      <SiteFooter />
      <BackToTop />
    </main>
  );
}
