import Link from "next/link";
import type { ComponentProps } from "react";

/**
 * A link that knows when to leave Next.js. /go/... counts a click and then
 * redirects to a form, so it must load once, on click: Next would prefetch it.
 */
export default function SmartLink({ href, ...props }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  if (href.startsWith("/go/") || /^[a-z]+:/i.test(href)) {
    const { prefetch: _prefetch, replace: _replace, scroll: _scroll, ...rest } = props;
    return <a href={href} {...rest} />;
  }
  return <Link href={href} {...props} />;
}
