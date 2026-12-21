import type { Metadata } from "next";
import { notFound } from "next/navigation";
import JobView from "@/components/site/JobView";
import { getJob, getJobs } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

export const revalidate = 300;

type Params = { slug: string };

export async function generateStaticParams() {
  return (await getJobs()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const role = await getJob(params.slug);
  if (!role) return {};

  return pageMeta({
    title: `${role.title} — Careers`,
    description: `${role.title} — ${role.area}, ${role.location}. ${role.summary}`,
    path: `/careers/${role.slug}`,
  });
}

export default async function RolePage({ params }: { params: Params }) {
  const role = await getJob(params.slug);
  if (!role) notFound();
  return <JobView role={role} />;
}
