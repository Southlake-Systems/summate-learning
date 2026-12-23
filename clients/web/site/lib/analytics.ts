/**
 * Thin wrappers around GA4 (gtag) and Meta Pixel (fbq).
 * Both are no-ops when the scripts are not loaded (missing IDs, ad blockers, dev).
 */

type Params = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

export const GA_ID = process.env.NEXT_PUBLIC_GA_ID;
export const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID;

/** Send a GA4 event, e.g. trackGA("generate_lead", { form: "apply" }). */
export function trackGA(event: string, params: Params = {}) {
  if (typeof window === "undefined") return;
  window.gtag?.("event", event, params);
}

/**
 * Send a Meta Pixel event. Standard events (Lead, Contact, CompleteRegistration,
 * ViewContent, ...) use "track"; anything else is sent with "trackCustom".
 */
const META_STANDARD = new Set([
  "AddPaymentInfo", "AddToCart", "AddToWishlist", "CompleteRegistration", "Contact",
  "CustomizeProduct", "Donate", "FindLocation", "InitiateCheckout", "Lead", "Purchase",
  "Schedule", "Search", "StartTrial", "SubmitApplication", "Subscribe", "ViewContent",
]);

export function trackMeta(event: string, params: Params = {}) {
  if (typeof window === "undefined") return;
  window.fbq?.(META_STANDARD.has(event) ? "track" : "trackCustom", event, params);
}
