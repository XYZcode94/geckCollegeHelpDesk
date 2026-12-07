/* eslint-disable @next/next/no-img-element -- ImageResponse renders embedded asset data with Satori. */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { SITE_URL } from "@/lib/seo";

export const alt =
  "Government Engineering College Kishanganj campus and official college portal";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const [campusImage, collegeLogo] = await Promise.all([
  readFile(join(process.cwd(), "public/campus/1000007610.jpg")),
  readFile(join(process.cwd(), "public/favicon/android-icon-512x512.png")),
]);

const campusImageSrc = `data:image/jpeg;base64,${campusImage.toString("base64")}`;
const collegeLogoSrc = `data:image/png;base64,${collegeLogo.toString("base64")}`;

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          overflow: "hidden",
          backgroundColor: "#081426",
          color: "#f8fafc",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            width: "60%",
            height: "100%",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "48px 50px",
            background:
              "linear-gradient(145deg, #122744 0%, #081426 100%)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "20px",
            }}
          >
            <div
              style={{
                display: "flex",
                width: "84px",
                height: "84px",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: "50%",
                backgroundColor: "#ffffff",
                padding: "6px",
              }}
            >
              <img
                src={collegeLogoSrc}
                alt=""
                width={72}
                height={72}
                style={{ objectFit: "contain" }}
              />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "7px" }}>
              <span
                style={{
                  color: "#f6c85f",
                  fontSize: "19px",
                  fontWeight: 700,
                  letterSpacing: "0.16em",
                }}
              >
                GECK · KISHANGANJ
              </span>
              <span
                style={{
                  color: "#e2e8f0",
                  fontSize: "13px",
                  letterSpacing: "0.06em",
                }}
              >
                GOVERNMENT ENGINEERING COLLEGE
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "11px",
            }}
          >
            <span
              style={{
                color: "#f6c85f",
                fontSize: "14px",
                fontWeight: 700,
                letterSpacing: "0.14em",
              }}
            >
              OFFICIAL COLLEGE PORTAL
            </span>
            <span
              style={{
                fontSize: "47px",
                fontWeight: 700,
                lineHeight: 1.04,
              }}
            >
              Government Engineering
            </span>
            <span
              style={{
                color: "#ffffff",
                fontSize: "51px",
                fontWeight: 700,
                lineHeight: 1.05,
              }}
            >
              College Kishanganj
            </span>
            <span
              style={{
                marginTop: "7px",
                color: "#e2e8f0",
                fontSize: "18px",
              }}
            >
              Academics, departments and campus information
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderTop: "1px solid rgba(255, 255, 255, 0.32)",
              paddingTop: "15px",
              color: "#cbd5e1",
              fontSize: "13px",
              letterSpacing: "0.05em",
            }}
          >
            <span>KISHANGANJ, BIHAR</span>
            <span>{new URL(SITE_URL).host}</span>
          </div>
        </div>
        <div
          style={{
            display: "flex",
            flex: 1,
            height: "100%",
            overflow: "hidden",
            borderLeft: "8px solid #f6c85f",
          }}
        >
          <img
            src={campusImageSrc}
            alt=""
            width={size.width}
            height={size.height}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </div>
      </div>
    ),
    size
  );
}
