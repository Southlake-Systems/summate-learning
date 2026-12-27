import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PostView from "@/components/blog/PostView";
import { getPost, getPosts } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

export const revalidate = 300;

type Props = { params: { slug: string } };

export async function generateStaticParams() {
  return (await getPosts()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost(params.slug);
  if (!post) return { title: "Post not found" };

  const meta = pageMeta({
    title: post.title,
    description: post.excerpt,
    path: `/blogs/${post.slug}`,
  });

  return {
    ...meta,
    openGraph: {
      ...meta.openGraph,
      type: "article",
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: [post.author],
      tags: post.tags,
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const post = await getPost(params.slug);
  if (!post) notFound();
  return <PostView post={post} />;
}
