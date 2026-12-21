"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Briefcase, ExternalLink, GraduationCap, History, House, LogOut, Megaphone, Menu, Settings, X } from "lucide-react";
import { api, getToken, setTokens } from "@/lib/api";
import { websiteUrl } from "@/lib/content";
import { FeedbackProvider, Loading } from "@/components/ui";

const NAV = [
  { href: "/dashboard", label: "Overview", icon: House },
  { href: "/courses", label: "Courses and batches", icon: GraduationCap },
  { href: "/careers", label: "Careers", icon: Briefcase },
  { href: "/banners", label: "Banners", icon: Megaphone },
  { href: "/settings", label: "Site settings", icon: Settings },
  { href: "/activity", label: "Activity", icon: History },
];

const ROW = "flex min-h-10 w-full items-center gap-3 rounded-control px-3 font-medium";

export default function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<{ name: string; username: string } | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!getToken()) {
      router.replace("/login");
      return;
    }
    api<{ user: { name: string; username: string } }>("/auth/me/")
      .then((data) => setUser(data.user))
      .catch(() => router.replace("/login"));
  }, [router]);

  useEffect(() => setMenuOpen(false), [pathname]);

  async function signOut() {
    await api("/auth/logout/", { method: "POST" }).catch(() => null);
    setTokens(null);
    router.replace("/login");
  }

  if (!user) return <Loading />;

  return (
    <FeedbackProvider>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-control focus:bg-surface focus:px-4 focus:py-2">
        Skip to content
      </a>
      <div className="min-h-screen lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
        <div className="bg-mist lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
          <div className="flex items-center justify-between px-5 py-3 lg:px-6 lg:pb-5 lg:pt-6">
            <Link href="/dashboard" className="rounded-control">
              <Image src="/logo.png" alt="Summate Learning admin" width={132} height={43} priority />
            </Link>
            <button
              type="button"
              className="-mr-2 grid h-11 w-11 place-items-center rounded-control lg:hidden"
              aria-expanded={menuOpen}
              aria-controls="menu"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
            </button>
          </div>
          <div id="menu" className={`${menuOpen ? "flex" : "hidden"} flex-1 flex-col px-3 pb-4 lg:flex`}>
            <nav aria-label="Main" className="grid gap-1">
              {NAV.map(({ href, label, icon: Icon }) => {
                const active = pathname === href || pathname.startsWith(`${href}/`);
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`${ROW} ${active ? "bg-surface text-ink" : "text-body hover:bg-surface/60 hover:text-ink"}`}
                  >
                    <Icon size={18} aria-hidden="true" className={active ? "text-action" : ""} />
                    {label}
                  </Link>
                );
              })}
            </nav>
            <div className="mt-4 grid gap-1 border-t border-line pt-4 lg:mt-auto">
              <a href={websiteUrl()} target="_blank" rel="noreferrer" className={`${ROW} text-body hover:bg-surface/60 hover:text-ink`}>
                <ExternalLink size={18} aria-hidden="true" />
                View website
              </a>
              <button type="button" onClick={signOut} className={`${ROW} text-left text-body hover:bg-surface/60 hover:text-ink`}>
                <LogOut size={18} aria-hidden="true" />
                <span className="min-w-0 truncate">Sign out {user.name || user.username}</span>
              </button>
            </div>
          </div>
        </div>
        <main id="main" className="min-w-0 px-4 py-7 sm:px-8 lg:px-12 lg:py-10">
          <div className="mx-auto max-w-[1080px]">{children}</div>
        </main>
      </div>
    </FeedbackProvider>
  );
}
