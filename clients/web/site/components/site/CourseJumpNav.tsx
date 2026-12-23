"use client";

import { useEffect, useState } from "react";
import Link from "@/components/site/SmartLink";
import { ArrowUpRight } from "lucide-react";

export type CourseJumpItem = { id: string; label: string };

/**
 * Sticky, scroll-spy sub-navigation for long course pages.
 *
 * Every item is a heading anchor, so readers can jump straight to a section
 * (or scroll through them in order), with the Apply action always in reach.
 */
export default function CourseJumpNav({
  items,
  applyHref,
  applyLabel = "Apply now",
  label = "On this page",
}: {
  items: CourseJumpItem[];
  applyHref: string;
  applyLabel?: string;
  label?: string;
}) {
  const [active, setActive] = useState(items[0]?.id ?? "");

  useEffect(() => {
    const sections = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible[0]) setActive(visible[0].target.id);
      },
      // Leave room for the main nav and this bar, and trigger near the top.
      { rootMargin: "-150px 0px -65% 0px", threshold: 0 }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [items]);

  return (
    <div className="sticky top-[76px] z-40 border-b border-slate-200 bg-white/95 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center gap-1 px-6 py-2 lg:px-8">
        <span className="mr-1 hidden shrink-0 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400 sm:block">
          {label}
        </span>

        <nav
          aria-label={label}
          className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto scrollbar-hide"
        >
          {items.map((item) => {
            const isActive = active === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={isActive ? "true" : undefined}
                className={`inline-flex min-h-9 shrink-0 items-center rounded-full px-3 text-[13px] font-semibold transition-colors ${
                  isActive
                    ? "bg-[#E9F4EF] text-[#1C5E6E]"
                    : "text-slate-600 hover:bg-[#F4FAF7] hover:text-[#1C5E6E]"
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <Link
          href={applyHref}
          className="group ml-2 inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full bg-[#F2A93B] px-3.5 text-[13px] font-bold text-[#0F2A31] transition-colors hover:bg-[#D98A1F]"
        >
          {applyLabel}
          <ArrowUpRight
            size={13}
            strokeWidth={2.4}
            aria-hidden="true"
            className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </Link>
      </div>
    </div>
  );
}
