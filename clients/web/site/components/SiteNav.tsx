"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "@/components/site/SmartLink";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, X } from "lucide-react";
import Icon from "@/components/ui/Icon";
import { useSite } from "@/components/site/SiteProvider";
import { nav, type NavItem } from "@/lib/siteContent";

function isActive(pathname: string, item: NavItem) {
  if (item.children) return item.children.some((c) => pathname === c.href);
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

const FDE_PATH = "/courses/ai-augmented-forward-deployed-engineer";
const SINGLE_COURSE_PATHS = ["/courses/ai-augmented-full-stack-developer", "/courses/devops-engineering"];

export default function SiteNav() {
  const pathname = usePathname() ?? "/";
  const { apply, applyLabel: whenOpen, whatsappUrl } = useSite();
  // FDE is the default choice: the header says so on the home and FDE pages.
  const applyLabel = pathname === "/" || pathname === FDE_PATH ? whenOpen("Apply for FDE") : apply.label;
  // The mobile bar pushes FDE everywhere except the single-course pages.
  const barApplyLabel = SINGLE_COURSE_PATHS.includes(pathname) ? "Apply now" : whenOpen("Apply for FDE");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  // Close menus on route change.
  useEffect(() => {
    setMobileOpen(false);
    setOpenMenu(null);
  }, [pathname]);

  // Close the dropdown on outside click or Escape.
  useEffect(() => {
    if (!openMenu) return;
    const onClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenMenu(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu(null);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [openMenu]);

  return (
    <>
    <header
      className={`sticky top-0 z-50 w-full border-b transition-all duration-300 ${
        scrolled
          ? "border-slate-200 bg-white/95 shadow-[0_8px_30px_rgba(15, 42, 49,0.07)] backdrop-blur-xl"
          : "border-slate-100 bg-white"
      }`}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#9FDEAF]/25 to-transparent" />

      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-6 lg:px-8">
        <Link href="/" aria-label="Summate Learning home" className="group flex items-center">
          <Image
            src="/logo.png"
            alt="Summate Learning"
            width={200}
            height={52}
            priority
            className="h-[42px] w-auto object-contain transition-transform duration-200 group-hover:scale-[1.015] xl:h-[50px]"
          />
        </Link>

        {/* Desktop navigation */}
        <nav ref={navRef} className="hidden items-center gap-0.5 lg:flex xl:gap-1" aria-label="Primary navigation">
          {nav.links.map((link) => {
            const active = isActive(pathname, link);
            const base = `relative inline-flex min-h-11 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-2 text-[13px] font-semibold transition-colors duration-200 xl:px-3.5 xl:text-[14px] ${
              active ? "text-[#1C5E6E]" : "text-[#2A444A] hover:text-[#0F2A31]"
            }`;

            if (!link.children) {
              return (
                <Link key={link.label} href={link.href} className={base} aria-current={active ? "page" : undefined}>
                  {link.label}
                </Link>
              );
            }

            const open = openMenu === link.label;
            return (
              <div
                key={link.label}
                className="relative"
                onMouseEnter={() => setOpenMenu(link.label)}
                onMouseLeave={() => setOpenMenu(null)}
              >
                <button
                  type="button"
                  className={base}
                  aria-expanded={open}
                  aria-haspopup="true"
                  onClick={() => setOpenMenu(open ? null : link.label)}
                >
                  {link.label}
                  <ChevronDown
                    size={15}
                    strokeWidth={2.2}
                    aria-hidden="true"
                    className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
                  />
                </button>

                <div
                  className={`absolute left-1/2 top-full w-[380px] -translate-x-1/2 pt-3 transition-all duration-200 ${
                    open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0"
                  }`}
                >
                  <ul className="rounded-2xl border border-slate-200 bg-white p-2 shadow-[0_24px_60px_rgba(15, 42, 49,0.12)]">
                    {link.children.map((child) => {
                      const childActive = pathname === child.href;
                      return (
                        <li key={child.href}>
                          <Link
                            href={child.href}
                            aria-current={childActive ? "page" : undefined}
                            className={`block rounded-xl px-4 py-3 transition-colors ${
                              childActive ? "bg-[#E9F4EF]" : "hover:bg-[#F4FAF7]"
                            }`}
                          >
                            <span className={`block text-[14px] font-semibold ${childActive ? "text-[#1C5E6E]" : "text-[#0F2A31]"}`}>
                              {child.label}
                            </span>
                            {child.description && (
                              <span className="mt-0.5 block text-[13px] text-slate-500">{child.description}</span>
                            )}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <a
            href={whatsappUrl()}
            target="_blank"
            rel="noreferrer"
            aria-label="Chat with us on WhatsApp"
            title="Chat with us on WhatsApp"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[#25D366]/40 bg-[#25D366]/10 text-[#128C4A] transition-colors duration-200 hover:bg-[#25D366]/20"
          >
            <Icon name="MessageCircle" size={19} strokeWidth={2} />
          </a>

          <Link
            href={apply.href}
            className="group inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full bg-[#F2A93B] px-4 py-2.5 text-[13px] font-semibold text-[#0F2A31] transition-colors duration-200 hover:bg-[#D98A1F] hover:text-[#0F2A31] xl:px-5 xl:text-[14px]"
          >
            {applyLabel}
            <Icon
              name="ArrowUpRight"
              size={15}
              strokeWidth={2.3}
              className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#0F2A31] transition-colors hover:bg-slate-50 lg:hidden"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
        >
          {mobileOpen ? <X size={19} strokeWidth={2} aria-hidden="true" /> : <Menu size={19} strokeWidth={2} aria-hidden="true" />}
        </button>
      </div>

      {/* Mobile menu */}
      <div
        id="mobile-nav"
        className={`overflow-y-auto border-t border-slate-100 bg-white transition-all duration-300 lg:hidden ${
          mobileOpen ? "max-h-[calc(100dvh-76px)] opacity-100" : "invisible max-h-0 opacity-0"
        }`}
      >
        <nav className="mx-auto max-w-7xl px-6 pb-8 pt-3" aria-label="Mobile navigation">
          <ul className="space-y-1">
            {nav.links.map((link) =>
              link.children ? (
                <li key={link.label} className="pb-2 pt-1">
                  <p className="px-4 pb-1 pt-2 text-[13px] font-medium text-slate-400">{link.label}</p>
                  <ul>
                    {link.children.map((child) => (
                      <li key={child.href}>
                        <Link
                          href={child.href}
                          aria-current={pathname === child.href ? "page" : undefined}
                          className={`block rounded-2xl px-4 py-3 text-[15px] font-semibold transition-colors ${
                            pathname === child.href ? "bg-[#E9F4EF] text-[#1C5E6E]" : "text-slate-700 hover:bg-[#F4FAF7]"
                          }`}
                        >
                          {child.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              ) : (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    aria-current={isActive(pathname, link) ? "page" : undefined}
                    className={`block rounded-2xl px-4 py-3 text-[15px] font-semibold transition-colors ${
                      isActive(pathname, link) ? "bg-[#E9F4EF] text-[#1C5E6E]" : "text-slate-700 hover:bg-[#F4FAF7]"
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              )
            )}
          </ul>

          <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-4">
            <a
              href={whatsappUrl()}
              target="_blank"
              rel="noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[#25D366]/50 bg-[#25D366]/10 py-3.5 text-[15px] font-semibold text-[#0F2A31] transition-colors hover:bg-[#25D366]/20"
            >
              <Icon name="MessageCircle" size={17} strokeWidth={2} />
              WhatsApp us
            </a>

            <Link
              href={apply.href}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0F2A31] py-3.5 text-[15px] font-semibold text-white hover:bg-[#1C5E6E] hover:text-white"
            >
              {applyLabel}
              <Icon name="ArrowUpRight" size={15} strokeWidth={2.3} />
            </Link>
          </div>
        </nav>
      </div>
    </header>

      {/* Mobile: Apply and WhatsApp always one tap away */}
      <div
        className={`fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur-md lg:hidden ${
          mobileOpen ? "hidden" : ""
        }`}
      >
        <div className="mx-auto flex max-w-md gap-2">
          <Link
            href={apply.href}
            className="flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-full bg-[#F2A93B] text-[15px] font-bold text-[#0F2A31] transition-colors hover:bg-[#D98A1F]"
          >
            {barApplyLabel}
            <Icon name="ArrowUpRight" size={15} strokeWidth={2.4} />
          </Link>
          <a
            href={whatsappUrl()}
            target="_blank"
            rel="noreferrer"
            className="flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-full border border-[#25D366]/60 bg-[#25D366]/10 text-[15px] font-bold text-[#0F2A31] transition-colors hover:bg-[#25D366]/20"
          >
            <Icon name="MessageCircle" size={16} strokeWidth={2} />
            WhatsApp us
          </a>
        </div>
      </div>
    </>
  );
}
