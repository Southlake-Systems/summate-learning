import { NextRequest } from "next/server";

export const dynamic = "force-dynamic";

const API_BASE = process.env.INTERNAL_API_BASE ?? "http://127.0.0.1:8000";

/**
 * Server-side proxy for /go/apply/<slug>. Django counts the click and redirects
 * to the application form, so the browser never calls the CMS host directly.
 * Implemented as a route handler (rather than next.config rewrites) so the
 * backend address is read at runtime rather than baked in at build time.
 */
async function proxy(request: NextRequest, context: { params: { path: string[] } }) {
  const slug = (context.params.path ?? []).join("/").replace(/^\/+|\/+$/g, "");
  const target = `${API_BASE}/go/apply/${slug}/${request.nextUrl.search}`;

  const headers = new Headers();
  for (const name of [
    "accept",
    "accept-language",
    "cookie",
    "referer",
    "user-agent",
    "x-forwarded-for",
    "cf-connecting-ip",
    "purpose",
    "sec-purpose",
  ]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }

  const response = await fetch(target, {
    method: request.method,
    headers,
    redirect: "manual",
    cache: "no-store",
  });

  const out = new Headers();
  const location = response.headers.get("location");
  if (location) out.set("location", location);
  const contentType = response.headers.get("content-type");
  if (contentType) out.set("content-type", contentType);
  return new Response(request.method === "HEAD" ? null : response.body, {
    status: response.status,
    headers: out,
  });
}

export { proxy as GET, proxy as HEAD };
