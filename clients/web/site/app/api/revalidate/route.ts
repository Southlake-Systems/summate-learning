import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export async function POST(request: NextRequest) {
  const secret = process.env.REVALIDATE_SECRET ?? "";
  const supplied = request.headers.get("x-revalidate-secret") ?? "";
  if (!secret || !safeEqual(secret, supplied)) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }
  const body = (await request.json().catch(() => ({}))) as { tags?: string[]; paths?: string[] };
  const tags = Array.isArray(body.tags) ? body.tags : [];
  const paths = Array.isArray(body.paths) ? body.paths : [];
  for (const tag of tags) {
    if (typeof tag === "string" && tag) revalidateTag(tag);
  }
  for (const path of paths) {
    if (typeof path === "string" && path.startsWith("/")) revalidatePath(path);
  }
  return NextResponse.json({ success: true, revalidated: { tags, paths } });
}
