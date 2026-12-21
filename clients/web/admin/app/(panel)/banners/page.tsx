"use client";

import { useCallback, useEffect, useState } from "react";
import { api, firstError } from "@/lib/api";
import { BANNER_PLACES, bannerState, formatTime, type Banner } from "@/lib/content";
import BannerEditor, { BannerPreview } from "@/components/BannerEditor";
import NotConnected from "@/components/NotConnected";
import { Button, EmptyState, Loading, Notice, PageHeader, Panel, StatusTag, useFeedback } from "@/components/ui";

export default function BannersPage() {
  const { toast } = useFeedback();
  const [banners, setBanners] = useState<Banner[] | null>(null);
  const [editing, setEditing] = useState<Banner | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setBanners((await api<{ banners: Banner[] }>("/site/manage/banners/")).banners);
      setError("");
    } catch (err) {
      setError(firstError(err));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (!banners) return error ? <Notice tone="danger" title="Couldn't load banners">{error}</Notice> : <Loading />;

  return (
    <div className="grid gap-6">
      <PageHeader title="Banners" intro="Each banner has a fixed place on the website. You choose what it says and when it shows." />
      <NotConnected what="Banners" />
      {error && <Notice tone="danger" title="Couldn't refresh the list">{error}</Notice>}
      <Panel>
        {banners.length === 0 && <EmptyState title="No banners set up">Ask a developer to load the starting content.</EmptyState>}
        <ul className="divide-y divide-line">
          {banners.map((banner) => {
            const place = BANNER_PLACES[banner.key] ?? { name: banner.key, where: "" };
            const state = bannerState(banner);
            const upcoming = banner.enabled && banner.starts_at && new Date(banner.starts_at) > new Date();
            return (
              <li key={banner.id} className="px-5 py-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-section">{place.name}</h2>
                    <p className="text-small text-muted">
                      {place.where}
                      {upcoming ? `, from ${formatTime(banner.starts_at!)}` : ""}
                      {banner.enabled && banner.ends_at ? `, until ${formatTime(banner.ends_at)}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusTag tone={state.tone}>{state.label}</StatusTag>
                    <Button small aria-label={`Edit ${place.name}`} onClick={() => setEditing(banner)}>Edit</Button>
                  </div>
                </div>
                <div className={`mt-3 ${state.tone === "off" ? "opacity-50" : ""}`}><BannerPreview banner={banner} /></div>
              </li>
            );
          })}
        </ul>
      </Panel>
      {editing && (
        <BannerEditor
          banner={editing}
          onClose={() => setEditing(null)}
          onSaved={(message) => {
            setEditing(null);
            toast(message);
            load();
          }}
        />
      )}
    </div>
  );
}
