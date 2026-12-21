import { AlertTriangle, Info, XCircle } from "lucide-react";

export type Tone = "live" | "attention" | "off";

const LEAF: Record<Tone, string> = { live: "bg-[#3f9d5b]", attention: "bg-attention", off: "bg-off" };
const TAG: Record<Tone, string> = {
  live: "bg-live-soft text-ink",
  attention: "bg-attention-soft text-attention-ink",
  off: "bg-off-soft text-body",
};

/** State of a course, batch, job or banner. Always says it in words as well as colour. */
export function StatusTag({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-0.5 text-small font-semibold ${TAG[tone]}`}>
      <span aria-hidden="true" className={`leaf h-2 w-2 ${LEAF[tone]}`} />
      {children}
    </span>
  );
}

export function PageHeader({
  title, intro, actions,
}: { title: string; intro?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
      <div className="min-w-0">
        <h1 className="font-display text-page">{title}</h1>
        {intro && <p className="mt-2 max-w-[62ch] text-body">{intro}</p>}
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </header>
  );
}

/** One bordered surface per topic. Put rows inside it, not more panels. */
export function Panel({
  title, aside, children, className = "",
}: { title?: string; aside?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`overflow-hidden rounded-panel border border-line bg-surface ${className}`}>
      {title && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 pb-1 pt-4">
          <h2 className="font-display text-section">{title}</h2>
          {aside}
        </div>
      )}
      {children}
    </section>
  );
}

export function Notice({
  tone = "info", title, children, action,
}: { tone?: "info" | "attention" | "danger"; title?: string; children?: React.ReactNode; action?: React.ReactNode }) {
  const Icon = tone === "danger" ? XCircle : tone === "attention" ? AlertTriangle : Info;
  const style = {
    info: "bg-mist text-ink",
    attention: "bg-attention-soft text-attention-ink",
    danger: "bg-danger-soft text-danger",
  }[tone];
  return (
    <div role={tone === "danger" ? "alert" : undefined} className={`flex items-start gap-3 rounded-control px-4 py-3 ${style}`}>
      <Icon size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className="text-small">{children}</div>}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({ title, children, action }: { title: string; children?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="px-5 py-10 text-center">
      <p className="font-display text-section">{title}</p>
      {children && <p className="mx-auto mt-1 max-w-[46ch] text-body">{children}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Loading({ label = "Loading" }: { label?: string }) {
  return <p role="status" className="py-16 text-center text-muted">{label}…</p>;
}

/** Fields that belong together inside an editor. */
export function FormSection({ title, intro, children }: { title: string; intro?: string; children: React.ReactNode }) {
  return (
    <section className="border-b border-line py-6 first:pt-1 last:border-0 last:pb-1">
      <h3 className="font-display text-section">{title}</h3>
      {intro && <p className="mt-1 text-small text-muted">{intro}</p>}
      <div className="mt-4 grid gap-5">{children}</div>
    </section>
  );
}
