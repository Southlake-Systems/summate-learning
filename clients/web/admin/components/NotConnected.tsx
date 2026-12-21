import { Notice } from "@/components/ui";

/**
 * The website still reads banners and settings from its own code
 * (site/lib/siteContent.ts). Remove this once it calls getSite().
 */
export default function NotConnected({ what }: { what: string }) {
  return (
    <Notice tone="attention" title={`${what} aren't connected to the website yet`}>
      Changes are saved here, but visitors won&apos;t see them until a developer connects this page.
    </Notice>
  );
}
