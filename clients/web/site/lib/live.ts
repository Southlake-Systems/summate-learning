/**
 * What the CMS sends about the site, and the small helpers every page needs.
 *
 * Copy in this repo never contains a batch name, date, seat count or phone
 * number. It says {batch} or {start_date}, and `t()` fills it from the CMS.
 */

export type LinkButton = { label: string; href: string };

export type SiteInfo = {
  name: string;
  legalName: string;
  email: string;
  careersEmail: string;
  phone: string;
  whatsapp: string;
  address: string[];
  postal: { street: string; city: string; state: string; postalCode: string };
  regions: string[];
  social: { label: string; href: string }[];
  circleUrl: string;
};

export type Announcement = { message: string; button: LinkButton };
export type Promo = { kicker: string; title: string; body: string; button: LinkButton };

export type SiteData = {
  site: SiteInfo;
  /** Details of the flagship course's next batch. */
  live: Record<string, string>;
  startDate: string | null;
  apply: LinkButton & { open: boolean };
  banners: { announcement: Announcement | null; promo: Promo | null };
};

/** Same rules as backend/core/live_text.py: capitalised where a sentence starts (links are left alone). */
export function fill<T>(value: T, live: Record<string, string>): T {
  if (typeof value === "string") {
    return value.replace(/\{([a-z_]+)\}/g, (token, name: string, at: number, all: string) => {
      const text = live[name];
      if (text === undefined) return token;
      const before = all.slice(0, at);
      const startsSentence = before === "" || /[.!?] $/.test(before);
      return startsSentence && !text.includes(":") ? text.charAt(0).toUpperCase() + text.slice(1) : text;
    }) as T;
  }
  if (Array.isArray(value)) return value.map((item) => fill(item, live)) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, fill(item, live)])) as T;
  }
  return value;
}

export function siteTools(data: SiteData) {
  const { site, apply } = data;
  const live = { ...data.live, apply_label: apply.label, apply_href: apply.href, circle_url: site.circleUrl || "/contact?topic=circle" };
  const whatsappUrl = (message = "Hi Summate Learning, I have a question about the FDE program.") =>
    `https://wa.me/${site.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
  return {
    ...data,
    /** True while the next batch is the first one ever. */
    founding: data.live.batch === "Batch 1",
    t: <T,>(value: T) => fill(value, live),
    /** Wording for an Apply button. When applications are closed, the CMS says what it does instead. */
    applyLabel: (whenOpen: string) => (apply.open ? whenOpen : apply.label),
    whatsappUrl,
    feeDetailsUrl: (course = "the FDE program") =>
      whatsappUrl(`Hi Summate, please share the fee details for ${course}, including the early-bird offer and instalments.`),
  };
}

export type SiteTools = ReturnType<typeof siteTools>;
