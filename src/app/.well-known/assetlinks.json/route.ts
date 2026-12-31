import { NextResponse } from "next/server";

export const dynamic = "force-static";

const ASSET_LINKS = [
  {
    relation: ["delegate_permission/common.handle_all_urls"],
    target: {
      namespace: "android_app",
      package_name: "in.ac.geckishanganj.helpdesk",
      sha256_cert_fingerprints: [
        "28:DB:BC:09:AB:FB:AE:4B:88:AB:0C:94:1E:6B:14:FE:3E:36:5B:94:FB:24:7E:69:23:F6:FA:76:79:5B:2A:54",
      ],
    },
  },
];

export async function GET() {
  return NextResponse.json(ASSET_LINKS, {
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
