"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { BANNER_PLACES, inputToMoment, momentToInput, type Banner } from "@/lib/content";
import { EditorSheet, FormSection, Switch, TextArea, TextField } from "@/components/ui";

type Copy = Pick<Banner, "key" | "kicker" | "title" | "body" | "text" | "cta_label">;

/** Close to how the website draws it, so length problems show before saving. */
export function BannerPreview({ banner }: { banner: Copy }) {
  const button = banner.cta_label || "Button";
  if (banner.key === "announcement") {
    return (
      <div className="flex items-center justify-between gap-4 rounded-control bg-[linear-gradient(90deg,#1c5e6e,#14454f,#0f2a31)] px-4 py-2 text-[12px] text-white">
        <span className="flex min-w-0 items-center gap-2 font-medium">
          <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-attention" />
          <span className="truncate">{banner.text || "Your message"}</span>
        </span>
        <span className="shrink-0 rounded-full bg-attention px-3 py-1 font-semibold text-ink">{button}</span>
      </div>
    );
  }
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-control bg-ink p-5 text-white">
      <div className="min-w-0 flex-1 basis-64">
        {banner.kicker && <p className="text-[12px] text-live">{banner.kicker}</p>}
        <p className="font-display text-[18px] font-semibold leading-snug">{banner.title || "Your title"}</p>
        {banner.body && <p className="mt-1 text-[13px] leading-relaxed text-white/80">{banner.body}</p>}
      </div>
      <span className="shrink-0 rounded-control bg-white px-4 py-2 text-[13px] font-semibold text-ink">{button}</span>
    </div>
  );
}

export default function BannerEditor({
  banner, onSaved, onClose,
}: { banner: Banner; onSaved: (message: string) => void; onClose: () => void }) {
  const place = BANNER_PLACES[banner.key] ?? { name: banner.key, where: "" };
  const [initial] = useState(() => ({
    enabled: banner.enabled, kicker: banner.kicker, title: banner.title, body: banner.body, text: banner.text,
    cta_label: banner.cta_label, cta_url: banner.cta_url,
    starts: momentToInput(banner.starts_at), ends: momentToInput(banner.ends_at),
  }));
  const [form, setForm] = useState(initial);
  const [dateError, setDateError] = useState("");
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));
  const isBar = banner.key === "announcement";

  async function save() {
    const { starts, ends, ...copy } = form;
    setDateError("");
    if (starts && ends && ends <= starts) {
      setDateError("Choose an end after the start.");
      throw new Error("The banner ends before it starts.");
    }
    await api(`/site/manage/banners/${banner.id}/`, {
      method: "PATCH",
      body: {
        ...copy,
        ...(starts !== initial.starts ? { starts_at: inputToMoment(starts) } : {}),
        ...(ends !== initial.ends ? { ends_at: inputToMoment(ends) } : {}),
      },
    });
    onSaved("Banner saved");
  }

  return (
    <EditorSheet
      title={place.name}
      intro={place.where}
      saveLabel="Save banner"
      dirty={JSON.stringify(form) !== JSON.stringify(initial)}
      onSave={save}
      onClose={onClose}
    >
      {(errors) => (
        <>
          <div className="sticky -top-5 z-10 -mx-5 -mt-5 mb-2 border-b border-line bg-canvas px-5 py-4 sm:-mx-6 sm:px-6">
            <p className="mb-2 text-small text-muted">Preview</p>
            <BannerPreview banner={{ key: banner.key, ...form }} />
          </div>
          <FormSection title="Message">
            {isBar ? (
              <TextArea label="Text" required rows={2} value={form.text} onChange={(text) => set({ text })} count={{ value: form.text.length, max: 90 }} help="Longer messages are cut off on phones." error={errors.text} />
            ) : (
              <>
                <TextField label="Small heading" optional maxLength={120} value={form.kicker} onChange={(kicker) => set({ kicker })} error={errors.kicker} />
                <TextField label="Title" required maxLength={200} value={form.title} onChange={(title) => set({ title })} error={errors.title} />
                <TextArea label="Text" optional value={form.body} onChange={(body) => set({ body })} error={errors.body} />
              </>
            )}
            <div className="grid gap-5 sm:grid-cols-[1fr_1.6fr]">
              <TextField label="Button text" required maxLength={80} value={form.cta_label} onChange={(cta_label) => set({ cta_label })} error={errors.cta_label} />
              <TextField label="Button link" required maxLength={500} value={form.cta_url} onChange={(cta_url) => set({ cta_url })} help="A page here, like /courses, or a full https:// link." error={errors.cta_url} />
            </div>
          </FormSection>
          <FormSection title="When it shows">
            <Switch label="Banner is on" checked={form.enabled} onChange={(enabled) => set({ enabled })} help="Turn off to hide it whatever the dates say." />
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField label="Start showing" type="datetime-local" optional value={form.starts} onChange={(starts) => set({ starts })} help="Empty means straight away." error={errors.starts_at} />
              <TextField label="Stop showing" type="datetime-local" optional min={form.starts} value={form.ends} onChange={(ends) => set({ ends })} help="Empty means until you turn it off." error={dateError || errors.ends_at} />
            </div>
          </FormSection>
        </>
      )}
    </EditorSheet>
  );
}
