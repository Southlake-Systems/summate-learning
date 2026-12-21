import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CourseView from "@/components/site/CourseView";
import { getCourse, getCourses } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

export const revalidate = 300;

export async function generateStaticParams() {
  return (await getCourses()).filter((course) => course.hasPage).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const course = await getCourse(params.slug);
  if (!course?.hasPage) return {};
  return pageMeta({ ...course.seo, path: `/courses/${course.slug}` });
}

export default async function CoursePage({ params }: { params: { slug: string } }) {
  const course = await getCourse(params.slug);
  if (!course?.hasPage) notFound();
  return <CourseView course={course} />;
}
