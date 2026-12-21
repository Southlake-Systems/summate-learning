"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function RootPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const token = (() => {
      try {
        return localStorage.getItem("summate-admin-access");
      } catch {
        return null;
      }
    })();
    router.replace(token ? "/dashboard" : "/login");
    setReady(true);
  }, [router]);

  if (!ready) return null;
  return <main className="grid min-h-screen place-items-center text-sm text-slate-500">Loading…</main>;
}
