import type { Metadata } from "next";
import HomeView from "@/components/home/HomeView";
import { getSite } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getSite();
  return pageMeta(t({
    title: "Summate Learning — AI-Augmented Forward Deployed Engineer Program",
    description:
      "Summate's flagship 24-week Forward Deployed Engineer program, live online and in person from Kochi, Kerala: full-stack, DevOps, applied AI and client delivery. Full-Stack and DevOps courses also available on their own. {batch} starts {start_date}.",
    path: "/",
  }));
}

export default function HomePage() {
  return <HomeView />;
}
