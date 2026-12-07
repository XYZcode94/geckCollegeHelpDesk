import { ImageResponse } from "next/og";
import { SITE_URL } from "@/lib/seo";

export const alt = "Government Engineering College Kishanganj official portal";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          color: "#f8fafc",
          background:
            "linear-gradient(135deg, #0b1729 0%, #142e4a 58%, #164e63 100%)",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "18px",
            color: "#fbbf24",
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: "0.12em",
          }}
        >
          GECK · KISHANGANJ
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 58,
              fontWeight: 700,
              lineHeight: 1.12,
            }}
          >
            Government Engineering
            <br />
            College Kishanganj
          </div>
          <div style={{ color: "#cbd5e1", fontSize: 28 }}>
            Official academic and campus information portal
          </div>
        </div>
        <div
          style={{
            color: "#cbd5e1",
            fontSize: 22,
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          <span>Kishanganj, Bihar</span>
          <span>{new URL(SITE_URL).host}</span>
        </div>
      </div>
    ),
    size
  );
}
