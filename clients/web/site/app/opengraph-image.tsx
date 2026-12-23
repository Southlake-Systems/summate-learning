import { ImageResponse } from "next/og";
import { getSite } from "@/lib/content";

export const alt = "Summate Learning — AI-Augmented Forward Deployed Engineer Program";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const { t } = await getSite();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
          background:
            "linear-gradient(135deg, #0F2A31 0%, #1C5E6E 55%, #9FDEAF 100%)",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 30, letterSpacing: 4, opacity: 0.85 }}>
          SUMMATE LEARNING
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              fontSize: 66,
              fontWeight: 800,
              lineHeight: 1.05,
              maxWidth: 1000,
            }}
          >
            AI-Augmented Forward Deployed Engineer
          </div>
          <div style={{ fontSize: 30, opacity: 0.9 }}>
            {t("Flagship program · 24 weeks · Online & offline · {batch} starts {start_date}")}
          </div>
        </div>
      </div>
    ),
    size
  );
}
