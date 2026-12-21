"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { Course } from "@/lib/content";
import { siteTools, type SiteData, type SiteTools } from "@/lib/live";

type Value = SiteTools & { courses: Course[] };
const SiteContext = createContext<Value | null>(null);

/** Gives client components the CMS details the layout loaded. */
export function SiteProvider({ data, courses, children }: { data: SiteData; courses: Course[]; children: ReactNode }) {
  const value = useMemo(() => ({ ...siteTools(data), courses }), [data, courses]);
  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useSite() {
  const value = useContext(SiteContext);
  if (!value) throw new Error("useSite() needs <SiteProvider>.");
  return value;
}
