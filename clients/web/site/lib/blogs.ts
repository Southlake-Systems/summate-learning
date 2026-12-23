import { randomUUID } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import seedData from "@/data/blogs.json";
import {
  type BlogInput,
  type BlogPost,
  parseTags,
  slugify,
} from "@/lib/blogUtils";

/**
 * Blog storage.
 *
 * Production reads and writes a private JSON object in AWS S3
 * (S3_BLOG_BUCKET / S3_BLOG_KEY, credentials from AWS_ACCESS_KEY_ID /
 * AWS_SECRET_ACCESS_KEY). Local development writes to `data/blogs.json`
 * (override with BLOG_DATA_FILE) when no bucket is configured.
 */
const DATA_FILE =
  process.env.BLOG_DATA_FILE ?? path.join(process.cwd(), "data", "blogs.json");
const S3_BUCKET = process.env.S3_BLOG_BUCKET ?? "";
const S3_KEY = process.env.S3_BLOG_KEY ?? "blog/posts.json";
const S3_REGION = process.env.AWS_REGION ?? "ap-south-1";
const USE_S3 = Boolean(S3_BUCKET);

let s3Client: S3Client | null = null;

function s3(): S3Client {
  if (!s3Client) s3Client = new S3Client({ region: S3_REGION });
  return s3Client;
}

function isNotFound(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const candidate = error as { name?: string; $metadata?: { httpStatusCode?: number } };
  return candidate.name === "NoSuchKey" || candidate.$metadata?.httpStatusCode === 404;
}

const WRITE_ERROR =
  "Could not save the blog posts. Check the blog storage configuration and try again.";

let writeQueue: Promise<unknown> = Promise.resolve();

/** Serialise writes so two saves can never clobber each other. */
function withWriteLock<T>(work: () => Promise<T>): Promise<T> {
  const run = writeQueue.then(work, work);
  writeQueue = run.then(
    () => undefined,
    () => undefined
  );
  return run;
}

function text(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function normalizePost(value: unknown): BlogPost | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Record<string, unknown>;
  const title = text(raw.title).trim();
  const slug = text(raw.slug).trim();
  const content = text(raw.content);
  if (!title || !slug || !content) return null;

  const createdAt = text(raw.createdAt, new Date().toISOString());
  const publishedAt = text(raw.publishedAt, createdAt);
  const status = raw.status === "draft" ? "draft" : "published";

  return {
    id: text(raw.id, slug),
    title,
    slug,
    excerpt: text(raw.excerpt).trim(),
    content,
    coverImage: text(raw.coverImage).trim(),
    author: text(raw.author, "Summate Learning").trim() || "Summate Learning",
    tags: parseTags(raw.tags as string[] | string | undefined),
    status,
    publishedAt,
    createdAt,
    updatedAt: text(raw.updatedAt, createdAt),
  };
}

function seedPosts(): BlogPost[] {
  return (seedData as unknown[])
    .map(normalizePost)
    .filter((post): post is BlogPost => post !== null);
}

function parseStoredPosts(raw: string): BlogPost[] | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    return parsed
      .map(normalizePost)
      .filter((post): post is BlogPost => post !== null);
  } catch {
    return null;
  }
}

async function readPosts(): Promise<BlogPost[]> {
  if (USE_S3) {
    try {
      const result = await s3().send(new GetObjectCommand({ Bucket: S3_BUCKET, Key: S3_KEY }));
      if (!result.Body) return seedPosts();
      const raw = await result.Body.transformToString();
      return parseStoredPosts(raw) ?? seedPosts();
    } catch (error) {
      if (isNotFound(error)) return seedPosts();
      throw error;
    }
  }

  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    return parseStoredPosts(raw) ?? seedPosts();
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return seedPosts();
    throw error;
  }
}

async function writePosts(posts: BlogPost[]): Promise<void> {
  if (USE_S3) {
    await s3().send(
      new PutObjectCommand({
        Bucket: S3_BUCKET,
        Key: S3_KEY,
        Body: `${JSON.stringify(posts, null, 2)}\n`,
        ContentType: "application/json",
        CacheControl: "no-store",
        ServerSideEncryption: "AES256",
      })
    );
    return;
  }

  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  const temporary = `${DATA_FILE}.${process.pid}.tmp`;
  await fs.writeFile(temporary, `${JSON.stringify(posts, null, 2)}\n`, "utf8");
  await fs.rename(temporary, DATA_FILE);
}

function time(value: string): number {
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}

function sortForAdmin(posts: BlogPost[]): BlogPost[] {
  return [...posts].sort(
    (a, b) => time(b.updatedAt) - time(a.updatedAt) || time(b.createdAt) - time(a.createdAt)
  );
}

function sortForPublic(posts: BlogPost[]): BlogPost[] {
  return [...posts].sort(
    (a, b) => time(b.publishedAt) - time(a.publishedAt) || time(b.createdAt) - time(a.createdAt)
  );
}

const RESERVED_SLUGS = new Set(["admin"]);

function uniqueSlug(posts: BlogPost[], desired: string, ignoreId?: string): string {
  const base = slugify(desired) || "post";
  let candidate = base;
  let suffix = 2;

  while (
    RESERVED_SLUGS.has(candidate) ||
    posts.some((post) => post.slug === candidate && post.id !== ignoreId)
  ) {
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }

  return candidate;
}

function deriveExcerpt(content: string): string {
  const plain = content
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#>*_`~\-]/g, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();

  if (plain.length <= 180) return plain;
  const cut = plain.slice(0, 180);
  const lastSpace = cut.lastIndexOf(" ");
  return `${cut.slice(0, lastSpace > 120 ? lastSpace : 180).trim()}…`;
}

function normalizeDate(value: string | undefined, fallback: string): string {
  if (!value) return fallback;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return fallback;
  return parsed.toISOString();
}

export async function getAllPosts(): Promise<BlogPost[]> {
  return sortForAdmin(await readPosts());
}

export async function getPublishedPosts(): Promise<BlogPost[]> {
  const posts = await readPosts();
  return sortForPublic(posts.filter((post) => post.status === "published"));
}

export async function getPublishedPostBySlug(
  slug: string
): Promise<BlogPost | null> {
  const posts = await readPosts();
  return (
    posts.find((post) => post.slug === slug && post.status === "published") ??
    null
  );
}

export type SaveResult =
  | { ok: true; post: BlogPost; posts: BlogPost[] }
  | { ok: false; error: string };

export async function savePost(input: BlogInput): Promise<SaveResult> {
  return withWriteLock(async () => {
    const title = String(input.title ?? "").trim();
    const content = String(input.content ?? "").trim();

    if (!title) return { ok: false, error: "Give the post a title." };
    if (!content) return { ok: false, error: "The post body can't be empty." };

    const posts = await readPosts();
    const existing = input.id
      ? posts.find((post) => post.id === input.id)
      : undefined;
    const now = new Date().toISOString();
    const status = input.status === "draft" ? "draft" : "published";
    const desiredSlug = input.slug?.trim() || title;
    const slug = uniqueSlug(posts, desiredSlug, existing?.id);

    const post: BlogPost = {
      id: existing?.id ?? randomUUID(),
      title,
      slug,
      excerpt: String(input.excerpt ?? "").trim() || deriveExcerpt(content),
      content,
      coverImage: String(input.coverImage ?? "").trim(),
      author:
        String(input.author ?? "").trim() ||
        existing?.author ||
        "Summate Learning",
      tags: parseTags(input.tags),
      status,
      publishedAt: normalizeDate(input.publishedAt, existing?.publishedAt ?? now),
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };

    const next = existing
      ? posts.map((entry) => (entry.id === existing.id ? post : entry))
      : [...posts, post];

    try {
      await writePosts(next);
    } catch {
      return { ok: false, error: WRITE_ERROR };
    }

    return { ok: true, post, posts: sortForAdmin(next) };
  });
}

export type DeleteResult =
  | { ok: true; posts: BlogPost[] }
  | { ok: false; error: string };

export async function deletePost(id: string): Promise<DeleteResult> {
  return withWriteLock(async () => {
    const posts = await readPosts();
    if (!posts.some((post) => post.id === id)) {
      return { ok: false, error: "That post no longer exists." };
    }

    const next = posts.filter((post) => post.id !== id);
    try {
      await writePosts(next);
    } catch {
      return { ok: false, error: WRITE_ERROR };
    }
    return { ok: true, posts: sortForAdmin(next) };
  });
}
