import Image from "next/image";
import { Check } from "lucide-react";
import { placement, placementPartner } from "@/lib/placement";

/**
 * Placement support with the ellow Launchpad partner credit.
 * Renders its own content only; the caller supplies the surrounding section.
 */
export default function PlacementBlock() {
  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
      <div className="lg:col-span-4">
        <p className="text-[13px] font-bold uppercase tracking-[0.12em] text-[#1C5E6E]">{placement.eyebrow}</p>
        <h2 className="mt-3 font-display text-[30px] font-bold leading-[1.1] tracking-[-0.03em] text-[#1C5E6E] sm:text-[36px]">
          {placement.title}
        </h2>
        <p className="mt-4 max-w-[42ch] text-base leading-[1.65] text-slate-600">{placement.lede}</p>

        <a
          href={placementPartner.href}
          target="_blank"
          rel="noreferrer"
          className="mt-8 inline-flex items-center gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 transition-colors hover:border-[#1C5E6E]"
        >
          <span className="text-[12px] font-semibold leading-tight text-slate-500">
            In partnership
            <br />
            with
          </span>
          <Image
            src={placementPartner.logo}
            alt={placementPartner.name}
            width={161}
            height={67}
            className="h-9 w-auto"
          />
          <span className="text-[14px] font-bold text-[#0F2A31]">Launchpad</span>
        </a>
      </div>

      <div className="lg:col-span-8">
        <ul className="grid gap-4 sm:grid-cols-2">
          {placement.items.map((item) => (
            <li key={item.title} className="rounded-3xl border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#E9F4EF] text-[#1C5E6E]">
                  <Check size={15} strokeWidth={2.6} aria-hidden="true" />
                </span>
                <h3 className="font-display text-[17px] font-bold tracking-[-0.01em] text-[#1C5E6E]">{item.title}</h3>
              </div>
              <p className="mt-3 text-[15px] leading-[1.6] text-slate-600">{item.body}</p>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-[14px] leading-[1.65] text-slate-500">
          {placement.partnerNote} {placement.disclosure}
        </p>
      </div>
    </div>
  );
}
