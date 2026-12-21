"use client";

import { useEffect, useState } from "react";
import { api, ApiError, firstError } from "@/lib/api";
import NotConnected from "@/components/NotConnected";
import { Button, cleanLines, FormSection, LinesField, Loading, Notice, PageHeader, Panel, TagsField, TextField, useFeedback } from "@/components/ui";

type Site = {
  name: string; legalName: string; email: string; careersEmail: string; phone: string;
  address: string[]; regions: string[]; social: { label: string; href: string }[];
};

const PLATFORMS = ["Instagram", "LinkedIn", "YouTube", "Facebook", "Threads", "X"];

export default function SettingsPage() {
  const { toast } = useFeedback();
  const [saved, setSaved] = useState<Site | null>(null);
  const [site, setSite] = useState<Site | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<{ site: Site }>("/site/manage/site/")
      .then((d) => {
        setSite(d.site);
        setSaved(d.site);
      })
      .catch((err) => setError(firstError(err)));
  }, []);

  if (!site) return error ? <Notice tone="danger" title="Couldn't load settings">{error}</Notice> : <Loading />;
  const set = (patch: Partial<Site>) => setSite({ ...site, ...patch });
  const dirty = JSON.stringify(site) !== JSON.stringify(saved);
  const platforms = [...PLATFORMS, ...site.social.map((s) => s.label).filter((l) => !PLATFORMS.includes(l))];

  function setSocial(label: string, href: string) {
    const rest = site!.social.some((s) => s.label === label)
      ? site!.social.map((s) => (s.label === label ? { label, href } : s))
      : [...site!.social, { label, href }];
    set({ social: rest });
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setErrors({});
    try {
      const { name, legalName, email, careersEmail, phone, regions } = site!;
      const result = await api<{ site: Site }>("/site/manage/site/", {
        method: "PATCH",
        body: {
          name, legalName, email, careersEmail, phone, regions,
          address: cleanLines(site!.address),
          social: site!.social.filter((s) => s.href.trim()),
        },
      });
      setSite(result.site);
      setSaved(result.site);
      toast("Settings saved");
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors(Object.fromEntries(Object.entries(err.fields).map(([k, v]) => [k, Array.isArray(v) ? String(v[0]) : String(v)])));
      }
      setError(firstError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid max-w-[760px] gap-6">
      <PageHeader title="Site settings" intro="Contact details and links used across the website." />
      <NotConnected what="Site settings" />
      <form onSubmit={save}>
        <Panel>
          <div className="px-5 py-5 sm:px-6">
            {error && <div className="mb-5"><Notice tone="danger" title="Not saved">{error}</Notice></div>}
            <FormSection title="Organisation">
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField label="Name" required value={site.name} onChange={(name) => set({ name })} error={errors.name} />
                <TextField label="Legal name" value={site.legalName} onChange={(legalName) => set({ legalName })} help="Used in the footer and legal pages." error={errors.legalName} />
              </div>
              <LinesField label="Address" rows={4} value={site.address} onChange={(address) => set({ address })} help="One line per address line." error={errors.address} />
              <TagsField label="Regions served" value={site.regions} onChange={(regions) => set({ regions })} placeholder="Type a state, press Enter" error={errors.regions} />
            </FormSection>
            <FormSection title="Contact">
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField label="Phone and WhatsApp" type="tel" required value={site.phone} onChange={(phone) => set({ phone })} help="Every WhatsApp button uses this number." error={errors.phone} />
                <TextField label="General email" type="email" required value={site.email} onChange={(email) => set({ email })} error={errors.email} />
                <TextField label="Careers email" type="email" value={site.careersEmail} onChange={(careersEmail) => set({ careersEmail })} help="Where job applications are sent." error={errors.careersEmail} />
              </div>
            </FormSection>
            <FormSection title="Social links" intro="Leave a link empty to hide its icon.">
              <div className="grid gap-5 sm:grid-cols-2">
                {platforms.map((label) => (
                  <TextField key={label} label={label} type="url" placeholder="https://" value={site.social.find((s) => s.label === label)?.href ?? ""} onChange={(href) => setSocial(label, href)} />
                ))}
              </div>
            </FormSection>
          </div>
          <div className="flex items-center justify-end gap-3 border-t border-line bg-canvas px-5 py-3 sm:px-6">
            <p className="mr-auto text-small text-muted">{dirty ? "You have unsaved changes." : "Everything is saved."}</p>
            {dirty && <Button onClick={() => setSite(saved)}>Undo changes</Button>}
            <Button type="submit" variant="primary" disabled={busy || !dirty}>{busy ? "Saving…" : "Save settings"}</Button>
          </div>
        </Panel>
      </form>
    </div>
  );
}
