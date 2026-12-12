import type { Metadata } from "next";
import HomeView from "@/components/home/HomeView";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Summate Learning — AI-Augmented Forward Deployed Engineer Program",
  description:
    "Summate's flagship 24-week Forward Deployed Engineer program, live online and in person from Kochi, Kerala: full-stack, DevOps, applied AI and client delivery. Full-Stack and DevOps courses also available on their own. Batch 1 starts 10 January 2027.",
  path: "/",
});

export default function HomePage() {
  return <HomeView />;
}
