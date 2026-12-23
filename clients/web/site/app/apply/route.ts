import { getSite } from "@/lib/content";

export const dynamic = "force-dynamic";

/** Old links to /apply go wherever the flagship course's Apply button goes. */
export async function GET(request: Request) {
  const { apply } = await getSite();
  const query = new URL(request.url).search;
  return new Response(null, { status: 307, headers: { Location: `${apply.href}${query}` } });
}
