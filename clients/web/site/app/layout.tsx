import type { Metadata } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import "./globals.css";
import "./components.css";
import { JsonLd } from "@/components/seo/JsonLd";
import { Analytics } from "@/components/analytics/Analytics";
import { SITE_URL } from "@/lib/seo";
import { SiteProvider } from "@/components/site/SiteProvider";
import { getCourses, getSite, type Course } from "@/lib/content";
import type { SiteInfo } from "@/lib/live";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const body = Figtree({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Summate Learning — AI-Augmented Forward Deployed Engineer Program",
    template: "%s | Summate Learning",
  },
  description:
    "Summate's flagship 24-week Forward Deployed Engineer program, live online and in person from Kochi, Kerala. Build, ship and run real software and AI for real businesses. Full-Stack and DevOps courses also available on their own.",
  applicationName: "Summate Learning",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: { icon: "/icon.png", apple: "/apple-icon.png" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Summate Learning",
    locale: "en_IN",
    title: "Summate Learning — AI-Augmented Forward Deployed Engineer Program",
    description:
      "Summate's flagship 24-week Forward Deployed Engineer program, live online and in person from Kochi, Kerala. Build, ship and run real software and AI for real businesses. Full-Stack and DevOps courses also available on their own.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Summate Learning — AI-Augmented Forward Deployed Engineer Program",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Summate Learning — AI-Augmented Forward Deployed Engineer Program",
    description:
      "Summate's flagship 24-week Forward Deployed Engineer program, live online and in person from Kochi, Kerala. Build, ship and run real software and AI for real businesses.",
    images: ["/opengraph-image"],
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const { legalName } = (await getSite()).site;
  return { ...metadata, authors: [{ name: legalName, url: SITE_URL }], creator: legalName, publisher: legalName };
}

const organizationSchema = (site: SiteInfo, courses: Course[]) => ({
  "@context": "https://schema.org",
  "@type": ["Organization", "EducationalOrganization"],
  name: "Summate Learning",
  legalName: site.legalName,
  url: SITE_URL,
  logo: `${SITE_URL}/icon.png`,
  email: site.email,
  telephone: site.phone,
  address: {
    "@type": "PostalAddress",
    streetAddress: site.postal.street,
    addressLocality: site.postal.city,
    addressRegion: site.postal.state,
    postalCode: site.postal.postalCode,
    addressCountry: "IN",
  },
  areaServed: site.regions,
  sameAs: site.social.map((entry) => entry.href),
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Summate Learning programs",
    itemListElement: courses
      .filter((course) => course.hasPage)
      .map((course) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Course",
          name: course.title,
          description: course.tagline,
          url: `${SITE_URL}/courses/${course.slug}`,
          courseMode: "blended",
          provider: {
            "@type": "EducationalOrganization",
            name: "Summate Learning",
            sameAs: SITE_URL,
          },
        },
      })),
  },
});

const websiteSchema = (site: SiteInfo) => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Summate Learning",
  url: SITE_URL,
  inLanguage: "en-IN",
  publisher: { "@type": "Organization", name: site.legalName, url: SITE_URL },
});

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [tools, courses] = await Promise.all([getSite(), getCourses()]);
  const { site, live, startDate, apply, banners } = tools;
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className="font-sans antialiased selection:bg-[#1C5E6E] selection:text-white">
        <JsonLd data={organizationSchema(site, courses)} />
        <JsonLd data={websiteSchema(site)} />
        <SiteProvider data={{ site, live, startDate, apply, banners }} courses={courses}>
          {children}
        </SiteProvider>
        <Analytics />
      </body>
    </html>
  );
}
