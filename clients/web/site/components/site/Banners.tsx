"use client";

import Link from "@/components/site/SmartLink";
import type { Announcement, Promo } from "@/lib/live";
import { useSite } from "@/components/site/SiteProvider";

/** The strip above the menu. Shown only while one is published in the CMS. */
export function AnnounceBar({ preview }: { preview?: Announcement }) {
  const { banners } = useSite();
  const banner = preview ?? banners.announcement;
  if (!banner) return null;

  return (
    <aside aria-label="Announcement" className="relative z-50 bg-[#0F2A31] text-white">
      <div className="mx-auto flex min-h-11 max-w-7xl items-center justify-center gap-x-4 gap-y-1 px-6 py-2 text-[14px] lg:px-8">
        <p className="min-w-0 font-medium leading-snug">{banner.message}</p>
        <Link
          href={banner.button.href}
          className="inline-flex min-h-8 shrink-0 items-center rounded-full bg-[#F2A93B] px-3.5 text-[13px] font-bold text-[#0F2A31] transition-colors hover:bg-[#D98A1F]"
        >
          {banner.button.label}
        </Link>
      </div>
    </aside>
  );
}

/** The wide block on the home page. */
export function PromoBanner({ preview }: { preview?: Promo }) {
  const { banners } = useSite();
  const banner = preview ?? banners.promo;
  if (!banner) return null;

  return (
    <section aria-label={banner.title} className="bg-white py-12 lg:py-16">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-7 rounded-[28px] border border-[#F2A93B]/50 bg-[#FEF6E8] p-8 sm:p-10 md:flex-row md:items-center">
          <div className="max-w-2xl">
            {banner.kicker && <p className="text-[14px] font-semibold text-[#1C5E6E]">{banner.kicker}</p>}
            <h2 className="mt-1 font-display text-[28px] font-bold leading-[1.12] tracking-[-0.03em] text-[#0F2A31] sm:text-[34px]">
              {banner.title}
            </h2>
            {banner.body && <p className="mt-3 text-base leading-[1.65] text-slate-700">{banner.body}</p>}
          </div>
          <Link
            href={banner.button.href}
            className="inline-flex h-12 shrink-0 items-center rounded-full bg-[#F2A93B] px-6 text-[15px] font-semibold text-[#0F2A31] transition-colors hover:bg-[#D98A1F]"
          >
            {banner.button.label}
          </Link>
        </div>
      </div>
    </section>
  );
}
