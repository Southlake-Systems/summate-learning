import type { Metadata } from "next";
import { AnnounceBar, PromoBanner } from "@/components/site/Banners";
import PostView from "@/components/blog/PostView";
import CourseView from "@/components/site/CourseView";
import JobView from "@/components/site/JobView";
import { PageShell, Section } from "@/components/site/Page";
import SiteNav from "@/components/SiteNav";
import { getPreview } from "@/lib/content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Preview", robots: { index: false, follow: false } };

/** Where the CMS sends drafts, so staff see them on the real website before publishing. */
export default async function PreviewPage({ searchParams }: { searchParams: { token?: string } }) {
  const preview = await getPreview(searchParams.token ?? "");
  switch (preview?.kind) {
    case "course":
      return <CourseView course={preview.payload} />;
    case "job":
      return <JobView role={preview.payload} />;
    case "post":
      return <PostView post={preview.payload} />;
    case "announcement":
      return (
        <>
          <AnnounceBar preview={preview.payload} />
          <SiteNav />
        </>
      );
    case "promo":
      return <PromoBanner preview={preview.payload} />;
    default:
      return (
        <PageShell>
          <Section>
            <h1 className="font-display text-3xl font-bold text-[#0F2A31]">This preview has expired</h1>
            <p className="mt-3 text-slate-600">Go back to the admin and open the preview again.</p>
          </Section>
        </PageShell>
      );
  }
}
