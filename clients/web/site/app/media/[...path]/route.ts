import { NextRequest } from "next/server";

export const dynamic = "force-dynamic";

const API_BASE = process.env.INTERNAL_API_BASE ?? "http://127.0.0.1:8000";

/**
 * Serve images uploaded in the CMS from the website's own host, so blog cover
 * URLs stay relative and never depend on the CMS hostname. Read at runtime, like
 * the /go/apply proxy.
 */
async function proxy(request: NextRequest, context: { params: { path: string[] } }) {
  const parts = context.params.path ?? [];
  if (parts.some((part) => part === "." || part === "..")) {
    return new Response("Not found", { status: 404 });
  }
  const path = parts.map(encodeURIComponent).join("/");
  const target = `${API_BASE}/media/${path}${request.nextUrl.search}`;

  const response = await fetch(target, {
    method: request.method,
    cache: "no-store",
  });

  const out = new Headers();
  for (const name of ["content-type", "content-length", "last-modified", "etag"]) {
    const value = response.headers.get(name);
    if (value) out.set(name, value);
  }
  if (response.ok) out.set("cache-control", "public, max-age=86400");
  return new Response(request.method === "HEAD" ? null : response.body, {
    status: response.status,
    headers: out,
  });
}

export { proxy as GET, proxy as HEAD };
