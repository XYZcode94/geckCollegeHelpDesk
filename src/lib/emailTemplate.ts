export type EmailAccentVariant = "student" | "staff" | "admin" | "success" | "warning" | "danger";

export interface EmailDetailRow {
  label: string;
  value: string;
  mono?: boolean;
}

export interface CollegeEmailOptions {
  portalLabel: string;
  heading: string;
  recipientName: string;
  accent?: EmailAccentVariant;
  introHtml: string;
  otpCode?: string;
  otpLabel?: string;
  otpExpiryText?: string;
  details?: EmailDetailRow[];
  calloutTitle?: string;
  calloutText?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  appDeepLink?: string;
  appDeepLinkLabel?: string;
  showFallbackUrl?: boolean;
  bodyNoteHtml?: string;
  footerSecurityNote?: string;
}

const ACCENT_MAP: Record<EmailAccentVariant, { main: string; soft: string; border: string }> = {
  student: { main: "#e9680b", soft: "#fff7ed", border: "#fed7aa" },
  staff: { main: "#0284c7", soft: "#f0f9ff", border: "#bae6fd" },
  admin: { main: "#0f766e", soft: "#f0fdfa", border: "#99f6e4" },
  success: { main: "#16a34a", soft: "#f0fdf4", border: "#bbf7d0" },
  warning: { main: "#d97706", soft: "#fffbeb", border: "#fde68a" },
  danger: { main: "#dc2626", soft: "#fef2f2", border: "#fecaca" },
};

export function escapeEmailHtml(value: string): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function getCanonicalAppUrl(): string {
  return (
    process.env.APP_URL?.trim() ||
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    "https://geckcollegehelpdesk.vercel.app"
  ).replace(/\/+$/, "");
}

export function renderCollegeEmail(options: CollegeEmailOptions): string {
  const appUrl = getCanonicalAppUrl();
  const logoUrl = `${appUrl}/logo.png`;
  const palette = ACCENT_MAP[options.accent ?? "student"];
  const safeName = escapeEmailHtml(options.recipientName);
  const safeHeading = escapeEmailHtml(options.heading);
  const safePortal = escapeEmailHtml(options.portalLabel);

  const otpBlock = options.otpCode
    ? `
      <div style="margin:24px 0;padding:22px 16px;background:${palette.soft};border:1.5px dashed ${palette.main};border-radius:14px;text-align:center;">
        <div style="font-size:10px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:${palette.main};margin-bottom:8px;">
          ${escapeEmailHtml(options.otpLabel || "One-Time Verification Code")}
        </div>
        <div style="font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace;font-size:32px;font-weight:900;letter-spacing:10px;color:#0f172a;padding-left:10px;">
          ${escapeEmailHtml(options.otpCode)}
        </div>
        <div style="font-size:11px;color:#64748b;margin-top:10px;">
          ${escapeEmailHtml(
            options.otpExpiryText ||
              "Mix of uppercase letters & numbers · Case-insensitive · Expires in 10 minutes"
          )}
        </div>
      </div>
    `
    : "";

  const detailsBlock =
    options.details && options.details.length > 0
      ? `
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:14px 18px;margin:20px 0;">
        <table role="presentation" style="width:100%;border-collapse:collapse;font-size:13px;">
          ${options.details
            .map(
              (row, i) => `
              <tr>
                <td style="color:#64748b;padding:7px 8px 7px 0;width:44%;vertical-align:top;${
                  i > 0 ? "border-top:1px solid #e2e8f0;" : ""
                }">${escapeEmailHtml(row.label)}</td>
                <td style="color:#0f172a;font-weight:700;padding:7px 0;text-align:right;vertical-align:top;word-break:break-word;${
                  row.mono ? "font-family:'SFMono-Regular',Consolas,monospace;" : ""
                }${i > 0 ? "border-top:1px solid #e2e8f0;" : ""}">${escapeEmailHtml(row.value)}</td>
              </tr>`
            )
            .join("")}
        </table>
      </div>
    `
      : "";

  const calloutBlock =
    options.calloutText && options.calloutText.trim()
      ? `
      <div style="background:${palette.soft};border:1px solid ${palette.border};border-left:4px solid ${palette.main};border-radius:10px;padding:12px 14px;margin:18px 0;font-size:13px;line-height:1.55;color:#1e293b;">
        ${
          options.calloutTitle
            ? `<div style="font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:${palette.main};margin-bottom:4px;">${escapeEmailHtml(options.calloutTitle)}</div>`
            : ""
        }
        ${escapeEmailHtml(options.calloutText)}
      </div>
    `
      : "";

  const ctaBlock =
    options.ctaLabel && options.ctaUrl
      ? `
      <div style="text-align:center;margin:26px 0 14px 0;">
        <a href="${options.ctaUrl}" style="display:inline-block;background:${palette.main};color:#ffffff;text-decoration:none;font-weight:700;font-size:13px;letter-spacing:0.04em;padding:13px 30px;border-radius:12px;">
          ${escapeEmailHtml(options.ctaLabel)}
        </a>
      </div>
      ${
        options.appDeepLink
          ? `<div style="text-align:center;margin:0 0 20px 0;">
               <a href="${options.appDeepLink}" style="font-size:12px;font-weight:600;color:${palette.main};text-decoration:underline;">
                 ${escapeEmailHtml(options.appDeepLinkLabel || "Open directly in GECK Android App →")}
               </a>
             </div>`
          : ""
      }
      ${
        options.showFallbackUrl
          ? `<p style="color:#64748b;font-size:11px;line-height:1.55;margin:12px 0 0 0;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;">
               If the button does not work, copy and paste this link into your browser:<br />
               <a href="${options.ctaUrl}" style="color:${palette.main};word-break:break-all;text-decoration:underline;">${escapeEmailHtml(options.ctaUrl)}</a>
             </p>`
          : ""
      }
    `
      : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
  <title>${safeHeading} — GEC Kishanganj</title>
</head>
<body style="margin:0;padding:24px 12px;background-color:#f8f5f0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e7e2da;border-radius:20px;overflow:hidden;">
    <tr>
      <td style="height:5px;background:${palette.main};font-size:0;line-height:0;">&nbsp;</td>
    </tr>
    <tr>
      <td style="padding:24px 26px 18px 26px;border-bottom:1px solid #f1ece4;background:#fffdfb;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="width:100%;">
          <tr>
            <td style="width:52px;vertical-align:middle;">
              <img src="${logoUrl}" alt="GEC Kishanganj" width="44" height="44" style="display:block;width:44px;height:44px;border-radius:10px;border:1px solid #e7e2da;background:#ffffff;" />
            </td>
            <td style="vertical-align:middle;padding-left:10px;">
              <div style="font-size:13px;font-weight:800;color:#0f172a;letter-spacing:-0.01em;line-height:1.25;">
                Government Engineering College, Kishanganj
              </div>
              <div style="font-size:10.5px;color:#64748b;margin-top:2px;line-height:1.3;">
                Dept. of Science, Technology &amp; Technical Education, Govt. of Bihar
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td style="padding:26px 26px 22px 26px;">
        <div style="display:inline-block;font-size:10px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:${palette.main};background:${palette.soft};border:1px solid ${palette.border};border-radius:999px;padding:4px 10px;margin-bottom:12px;">
          ${safePortal}
        </div>
        <h1 style="margin:0 0 12px 0;font-size:22px;font-weight:800;color:#0f172a;letter-spacing:-0.02em;line-height:1.25;">
          ${safeHeading}
        </h1>
        <p style="margin:0 0 14px 0;font-size:14px;line-height:1.6;color:#334155;">
          Hello <strong>${safeName}</strong>,
        </p>
        <p style="margin:0 0 12px 0;font-size:13.5px;line-height:1.65;color:#475569;">
          ${options.introHtml}
        </p>
        ${otpBlock}
        ${detailsBlock}
        ${calloutBlock}
        ${ctaBlock}
        ${
          options.bodyNoteHtml
            ? `<p style="margin:14px 0 0 0;font-size:12.5px;line-height:1.6;color:#475569;">${options.bodyNoteHtml}</p>`
            : ""
        }
      </td>
    </tr>
    <tr>
      <td style="padding:18px 26px 22px 26px;background:#faf8f4;border-top:1px solid #f1ece4;">
        <p style="margin:0 0 8px 0;font-size:11px;line-height:1.55;color:#64748b;">
          ${escapeEmailHtml(
            options.footerSecurityNote ||
              "For your security, GEC Kishanganj will never ask for your password or OTP over phone or chat."
          )}
        </p>
        <p style="margin:0;font-size:10.5px;line-height:1.5;color:#94a3b8;">
          Official Automated Message · <a href="${appUrl}" style="color:#64748b;text-decoration:underline;">GECK College Helpdesk</a> · Kishanganj, Bihar — 855107
          <br />Please do not reply directly to this email.
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
