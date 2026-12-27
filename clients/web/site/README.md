# Summate Learning — Website

The public website. Courses, batches, jobs, blog posts, banners and contact details come from the CMS in `backend/`.

Built with **Next.js 14 (App Router) + TypeScript**. Styling uses the tokens and type
scale from the *Summate Learning Design System* (`app/globals.css`), with component
styles in `app/components.css`. Icons: `lucide-react`. Illustrations: custom flat SVG.

## Run

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm run start
```

Django must be running first (`roxey up` starts everything). See `.env.example` for the settings.

## Where content lives

| Content | Edit it in |
|---|---|
| Courses, batches, dates, seats, jobs, blog posts, banners, contact details, form links | The CMS. See `docs/cms-guide.md` |
| Other page copy, FAQs, leadership | `lib/siteContent.ts` and `lib/pageContent.ts` |

Never type a batch name, date, seat count or phone number into the code. Write `{batch}`, `{start_date}`, `{start_date_short}`, `{last_day}`, `{seats}` or `{phone}`, and pass the text through `t()`: from `await getSite()` on the server, or `useSite()` in a client component. `lib/content.ts` holds every CMS call.

Pages refresh as soon as someone publishes (`/api/revalidate`), and every five minutes regardless. `/preview` shows unpublished drafts to the CMS.

## Blog

The public blog lives at `/blogs`, with individual posts at `/blogs/[slug]`. Posts are written in the
CMS under **Blog**. Bodies are a small set of Markdown (headings, lists, quotes, bold, code, links)
drawn by `components/blog/BlogBody.tsx`. If you change what it supports, update the help text in
`backend/blog/models.py`.

## Images

`PlaceholderImage` (in `components/ui/primitives.tsx`) is a hatched panel standing in for
photography. When real assets arrive, drop them in `public/` and swap `PlaceholderImage`
for `next/image` with a real `src`.

## Design-system deviations (deliberate)

The reference sites are denser than the Summate Learning Design System's calm brief. Per
the brief owner's direction, this site adds: the scrolling partner marquee, the
testimonials carousel, count-up stats, coloured category badges, and hatched image
placeholders. Colour tokens, type scale and spacing still come straight from the design
system. All motion is disabled under `prefers-reduced-motion`.
