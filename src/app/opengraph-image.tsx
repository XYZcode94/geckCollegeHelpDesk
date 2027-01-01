/* eslint-disable @next/next/no-img-element -- ImageResponse renders embedded asset data with Satori. */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { SITE_URL } from "@/lib/seo";

export const alt =
  "Government Engineering College Kishanganj — Official College & Student Helpdesk Portal";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

let cachedAssets: { campusSrc: string; logoSrc: string } | null = null;

async function getEmbeddedAssets() {
  if (cachedAssets) return cachedAssets;
  const [campusImage, collegeLogo] = await Promise.all([
    readFile(join(process.cwd(), "public/campus/1000007610.jpg")),
    readFile(join(process.cwd(), "public/logo.png")),
  ]);
  cachedAssets = {
    campusSrc: `data:image/jpeg;base64,${campusImage.toString("base64")}`,
    logoSrc: `data:image/png;base64,${collegeLogo.toString("base64")}`,
  };
  return cachedAssets;
}

export default async function OpenGraphImage() {
  const { campusSrc, logoSrc } = await getEmbeddedAssets();
  const host = new URL(SITE_URL).host;

  return new ImageResponse(
    (
      <div
        style={{
          position: "relative",
          display: "flex",
          width: "1200px",
          height: "630px",
          overflow: "hidden",
          backgroundColor: "#0c0b0a",
          color: "#faf8f5",
          fontFamily: "Arial, sans-serif",
        }}
      >
        {/* Full-bleed GEC Kishanganj campus photograph */}
        <img
          src={campusSrc}
          alt=""
          width={1200}
          height={630}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "1200px",
            height: "630px",
            objectFit: "cover",
            objectPosition: "center",
          }}
        />

        {/* Cinematic dark gradient overlay for crisp text legibility on left & luminous campus on right */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "1200px",
            height: "630px",
            display: "flex",
            background:
              "linear-gradient(100deg, rgba(10,9,8,0.96) 0%, rgba(12,10,9,0.88) 48%, rgba(15,12,10,0.48) 76%, rgba(15,12,10,0.22) 100%)",
          }}
        />

        {/* Subtle bottom vignette so trust footer bar pops cleanly */}
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            width: "1200px",
            height: "150px",
            display: "flex",
            background:
              "linear-gradient(180deg, rgba(10,9,8,0) 0%, rgba(10,9,8,0.85) 100%)",
          }}
        />

        {/* Signature GEC Kishanganj saffron-orange accent bar */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "1200px",
            height: "7px",
            display: "flex",
            background:
              "linear-gradient(90deg, #e9680b 0%, #f59e0b 55%, #e9680b 100%)",
          }}
        />

        {/* Main Content Container */}
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            height: "100%",
            padding: "54px 64px 44px 64px",
          }}
        >
          {/* Top Brand Row */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
              <div
                style={{
                  display: "flex",
                  width: "78px",
                  height: "78px",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: "9999px",
                  backgroundColor: "#ffffff",
                  border: "3px solid rgba(233,104,11,0.9)",
                  padding: "6px",
                }}
              >
                <img
                  src={logoSrc}
                  alt=""
                  width={62}
                  height={62}
                  style={{ objectFit: "contain" }}
                />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                <span
                  style={{
                    fontSize: "20px",
                    fontWeight: 700,
                    letterSpacing: "0.14em",
                    color: "#f59e0b",
                  }}
                >
                  GEC KISHANGANJ
                </span>
                <span
                  style={{
                    fontSize: "13px",
                    fontWeight: 600,
                    letterSpacing: "0.08em",
                    color: "rgba(250,248,245,0.78)",
                  }}
                >
                  DEPT. OF SCIENCE, TECHNOLOGY &amp; TECHNICAL EDUCATION
                </span>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "9px 18px",
                borderRadius: "9999px",
                backgroundColor: "rgba(12,10,9,0.72)",
                border: "1px solid rgba(245,158,11,0.5)",
                fontSize: "13px",
                fontWeight: 700,
                letterSpacing: "0.12em",
                color: "#fcd34d",
              }}
            >
              <div
                style={{
                  display: "flex",
                  width: "8px",
                  height: "8px",
                  borderRadius: "9999px",
                  backgroundColor: "#e9680b",
                }}
              />
              <span>OFFICIAL PORTAL</span>
            </div>
          </div>

          {/* Center Hero Headline */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              maxWidth: "740px",
              gap: "10px",
            }}
          >
            <span
              style={{
                fontSize: "58px",
                fontWeight: 700,
                lineHeight: 1.04,
                letterSpacing: "-0.02em",
                color: "#ffffff",
              }}
            >
              Government Engineering
            </span>
            <span
              style={{
                fontSize: "62px",
                fontWeight: 700,
                lineHeight: 1.02,
                letterSpacing: "-0.02em",
                color: "#f59e0b",
              }}
            >
              College Kishanganj
            </span>
            <span
              style={{
                marginTop: "10px",
                fontSize: "22px",
                fontWeight: 400,
                lineHeight: 1.38,
                color: "rgba(250,248,245,0.88)",
              }}
            >
              Notices  ·  Results  ·  Timetables  ·  Student Helpdesk  ·  Android App
            </span>
          </div>

          {/* Bottom Institutional Trust Bar */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
              paddingTop: "18px",
              borderTop: "1px solid rgba(255,255,255,0.2)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "16px",
                fontSize: "15px",
                fontWeight: 600,
                color: "rgba(250,248,245,0.9)",
                letterSpacing: "0.04em",
              }}
            >
              <span>AICTE Approved</span>
              <span style={{ color: "#e9680b" }}>•</span>
              <span>BEU Patna Affiliated</span>
              <span style={{ color: "#e9680b" }}>•</span>
              <span>Kishanganj, Bihar</span>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                padding: "8px 18px",
                borderRadius: "10px",
                backgroundColor: "rgba(233,104,11,0.92)",
                color: "#ffffff",
                fontSize: "15px",
                fontWeight: 700,
                letterSpacing: "0.02em",
              }}
            >
              {host}
            </div>
          </div>
        </div>
      </div>
    ),
    size
  );
}
