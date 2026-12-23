"use client";

import Link from "next/link";
import { Check, Minus, MessageCircle } from "lucide-react";
import { fdeComparison } from "@/lib/fdeComparison";
import { useSite } from "@/components/site/SiteProvider";

const FDE_HREF = "/courses/ai-augmented-forward-deployed-engineer";

function Cell({ value }: { value: string | boolean }) {
  if (value === true) {
    return (
      <span className="inline-flex items-center gap-1.5 font-semibold text-[#1C5E6E]">
        <Check size={17} strokeWidth={2.6} aria-hidden="true" />
        Yes
      </span>
    );
  }
  if (value === false) {
    return (
      <span className="inline-flex items-center gap-1.5 text-slate-400">
        <Minus size={17} strokeWidth={2.2} aria-hidden="true" />
        No
      </span>
    );
  }
  return <>{value}</>;
}

/**
 * Time-and-content comparison of FDE against the single courses.
 * `showProgramLink` adds a link to the FDE page (not needed on the FDE page itself).
 */
export default function FdeComparison({ showProgramLink = false }: { showProgramLink?: boolean }) {
  const { feeDetailsUrl } = useSite();
  const { columns, rows, recommended } = fdeComparison;

  return (
    <div>
      <div className="overflow-x-auto rounded-3xl border border-slate-200 bg-white">
        <table className="w-full min-w-[760px] border-collapse text-left text-[15px]">
          <caption className="sr-only">{fdeComparison.title}</caption>
          <thead>
            <tr className="bg-[#F4FAF7]">
              <td className="w-[22%] px-5 py-4" />
              {columns.map((c, i) => (
                <th
                  key={c}
                  scope="col"
                  className={
                    i === recommended
                      ? "bg-[#0F2A31] px-5 py-4 align-bottom font-semibold text-white"
                      : "px-5 py-4 align-bottom font-semibold text-slate-600"
                  }
                >
                  {i === recommended && (
                    <span className="mb-2 block w-fit rounded-full bg-[#F2A93B] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.06em] text-[#0F2A31]">
                      Best value
                    </span>
                  )}
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-t border-slate-200 align-top">
                <th scope="row" className="px-5 py-4 font-display font-bold text-[#1C5E6E]">
                  {row.label}
                </th>
                {row.values.map((v, i) => (
                  <td
                    key={`${row.label}-${i}`}
                    className={
                      i === recommended
                        ? "bg-[#E9F4EF] px-5 py-4 font-medium text-[#0F2A31]"
                        : "px-5 py-4 text-slate-600"
                    }
                  >
                    <Cell value={v} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <a
          href={feeDetailsUrl("the FDE program and the single courses")}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#F2A93B] px-5 text-[15px] font-semibold text-[#0F2A31] transition-colors hover:bg-[#D98A1F]"
        >
          <MessageCircle size={16} strokeWidth={2} aria-hidden="true" />
          Get fee details on WhatsApp
        </a>
        {showProgramLink && (
          <Link
            href={FDE_HREF}
            className="inline-flex min-h-11 items-center text-[15px] font-semibold text-[#1C5E6E] hover:text-[#14454F]"
          >
            See the FDE program →
          </Link>
        )}
      </div>
    </div>
  );
}
