import nodemailer from "nodemailer";

export type RegistrationEmailTemplate =
  | "APPLICATION_SUBMITTED"
  | "APPLICATION_UNDER_REVIEW"
  | "APPLICATION_NEEDS_CORRECTION"
  | "APPLICATION_APPROVED_ACCOUNT_CREATED"
  | "APPLICATION_REJECTED"
  | "APPLICATION_CANCELLED";

export interface RegistrationEmailPayload {
  template: RegistrationEmailTemplate;
  recipientEmail: string;
  studentName: string;
  applicationRef: string;
  status: string;
  remarks?: string | null;
  nextSteps?: string;
  statusUrl?: string;
  dedupeKey: string;
}

export interface EmailSendResult {
  sent: boolean;
  deduplicated?: boolean;
  status: "SENT" | "FAILED" | "SKIPPED_DUPLICATE";
  errorMessage?: string;
}

export interface EmailLogAdapter {
  hasSent: (dedupeKey: string) => Promise<boolean>;
  record: (entry: {
    dedupeKey: string;
    recipientEmail: string;
    templateType: string;
    referenceId: string;
    status: "SENT" | "FAILED";
    errorMessage?: string;
    sentAt?: Date | null;
  }) => Promise<void>;
}

export type MailTransportFn = (options: {
  from: string;
  to: string;
  subject: string;
  html: string;
}) => Promise<void>;

function getDefaultPortalUrl(): string {
  return (process.env.NEXT_PUBLIC_APP_URL || "https://geckcollegehelpdesk.vercel.app").replace(
    /\/+$/,
    ""
  );
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function defaultMailTransport(): MailTransportFn {
  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
      user: process.env.EMAIL_SERVER_USER?.trim(),
      pass: process.env.EMAIL_SERVER_PASSWORD?.replace(/\s+/g, "").trim(),
    },
  });

  return async (opts) => {
    await transporter.sendMail(opts);
  };
}

export function buildRegistrationEmailContent(payload: RegistrationEmailPayload): {
  subject: string;
  html: string;
} {
  const portalUrl = getDefaultPortalUrl();
  const safeName = escapeHtml(payload.studentName);
  const safeRef = escapeHtml(payload.applicationRef);
  const safeStatus = escapeHtml(payload.status.replace(/_/g, " "));
  const safeRemarks = payload.remarks?.trim() ? escapeHtml(payload.remarks.trim()) : null;
  const link = payload.statusUrl || `${portalUrl}/student/login`;

  const metaByTemplate: Record<
    RegistrationEmailTemplate,
    { subject: string; heading: string; accent: string; defaultNext: string; cta: string }
  > = {
    APPLICATION_SUBMITTED: {
      subject: `Application Received (${payload.applicationRef}) — Pending Verification`,
      heading: "Application Received",
      accent: "#d97706",
      defaultNext:
        "Your registration application is waiting for staff verification. You can track your status or update pending details before review.",
      cta: "Check Application Status",
    },
    APPLICATION_UNDER_REVIEW: {
      subject: `Application Under Review (${payload.applicationRef})`,
      heading: "Application Under Review",
      accent: "#2563eb",
      defaultNext:
        "A staff verifier is currently reviewing your submitted details and documents. You will receive an email once a decision is made.",
      cta: "View Application Status",
    },
    APPLICATION_NEEDS_CORRECTION: {
      subject: `Action Required: Update Application (${payload.applicationRef})`,
      heading: "Correction Required",
      accent: "#ea580c",
      defaultNext:
        "Please review the staff remarks below, update your flagged details, and resubmit your application for verification.",
      cta: "Update Application Details",
    },
    APPLICATION_APPROVED_ACCOUNT_CREATED: {
      subject: `Approved & Account Created (${payload.applicationRef}) — GEC Kishanganj`,
      heading: "Application Approved & Account Ready",
      accent: "#16a34a",
      defaultNext:
        "Your application has been approved and your active student portal account has been created. You can now sign in with your registered email, roll number, or registration number.",
      cta: "Sign In to Student Portal",
    },
    APPLICATION_REJECTED: {
      subject: `Application Rejected (${payload.applicationRef}) — GEC Kishanganj`,
      heading: "Application Rejected",
      accent: "#dc2626",
      defaultNext:
        "No active student account was created. Please review the rejection remarks below. Re-registration with the same Roll Number or Email is blocked until cleared by the Webmaster.",
      cta: "View Application Details",
    },
    APPLICATION_CANCELLED: {
      subject: `Application Cancelled (${payload.applicationRef})`,
      heading: "Application Cancelled",
      accent: "#64748b",
      defaultNext:
        "This application has been cancelled and no active student account was created. Contact the Admission Cell if you need assistance.",
      cta: "Open Helpdesk Portal",
    },
  };

  const meta = metaByTemplate[payload.template];
  const nextSteps = escapeHtml(payload.nextSteps?.trim() || meta.defaultNext);

  const html = `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;max-width:560px;margin:auto;padding:28px 24px;border:1px solid #e2e8f0;border-radius:18px;background:#ffffff;">
      <span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:${meta.accent};text-transform:uppercase;">
        GEC Kishanganj — Student Registration
      </span>
      <h2 style="color:#0f172a;margin:6px 0 12px 0;font-size:21px;font-weight:800;">
        ${meta.heading}
      </h2>
      <p style="color:#334155;font-size:14px;line-height:1.6;margin:0 0 16px 0;">
        Dear <strong>${safeName}</strong>,
      </p>

      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px 16px;margin:0 0 16px 0;font-size:13px;">
        <div><span style="color:#64748b;">Application ID:</span> <strong style="font-family:monospace;color:#0f172a;">${safeRef}</strong></div>
        <div style="margin-top:6px;"><span style="color:#64748b;">Current Status:</span> <strong style="color:${meta.accent};">${safeStatus}</strong></div>
      </div>

      ${
        safeRemarks
          ? `<div style="background:#fff7ed;border-left:4px solid ${meta.accent};border-radius:8px;padding:12px 14px;margin:0 0 16px 0;font-size:13px;color:#0f172a;">
               <div style="font-size:11px;font-weight:700;text-transform:uppercase;color:${meta.accent};margin-bottom:4px;">Staff Remarks</div>
               ${safeRemarks}
             </div>`
          : ""
      }

      <p style="color:#475569;font-size:13px;line-height:1.6;margin:0 0 22px 0;">
        ${nextSteps}
      </p>

      <div style="text-align:center;margin:24px 0;">
        <a href="${link}" style="background:${meta.accent};color:#ffffff;text-decoration:none;padding:11px 24px;border-radius:10px;font-weight:700;font-size:13px;display:inline-block;">
          ${meta.cta}
        </a>
      </div>

      <p style="color:#94a3b8;font-size:11px;line-height:1.5;border-top:1px solid #f1f5f9;padding-top:14px;margin:0;">
        Automated notification from the GEC Kishanganj College Helpdesk. Please do not reply to this email.
      </p>
    </div>
  `;

  return { subject: meta.subject, html };
}

/**
 * Idempotent lifecycle email dispatcher.
 * - Checks `dedupeKey` before sending so retries never send duplicate emails.
 * - Catches SMTP errors gracefully and logs them without throwing or rolling back DB transactions.
 */
export async function dispatchRegistrationEmail(
  payload: RegistrationEmailPayload,
  deps: {
    logAdapter?: EmailLogAdapter;
    transport?: MailTransportFn;
    forceRetryFailed?: boolean;
  } = {}
): Promise<EmailSendResult> {
  const { logAdapter, transport } = deps;
  const recipient = payload.recipientEmail.trim().toLowerCase();

  // Only skip when a notification with this dedupeKey has ALREADY succeeded (status === "SENT").
  // Previously FAILED attempts are always allowed to retry safely using the same dedupeKey.
  if (logAdapter) {
    const alreadySent = await logAdapter.hasSent(payload.dedupeKey);
    if (alreadySent) {
      return { sent: false, deduplicated: true, status: "SKIPPED_DUPLICATE" };
    }
  }

  const { subject, html } = buildRegistrationEmailContent(payload);
  const send = transport || defaultMailTransport();

  try {
    await send({
      from: process.env.EMAIL_FROM || process.env.EMAIL_SERVER_USER || "noreply@geckishanganj.org",
      to: recipient,
      subject,
      html,
    });

    if (logAdapter) {
      await logAdapter.record({
        dedupeKey: payload.dedupeKey,
        recipientEmail: recipient,
        templateType: payload.template,
        referenceId: payload.applicationRef,
        status: "SENT",
        sentAt: new Date(),
      });
    }

    return { sent: true, status: "SENT" };
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : "Email delivery failed.";
    console.error("[Registration Email Error]:", payload.template, payload.applicationRef, errorMessage);

    if (logAdapter) {
      await logAdapter.record({
        dedupeKey: payload.dedupeKey,
        recipientEmail: recipient,
        templateType: payload.template,
        referenceId: payload.applicationRef,
        status: "FAILED",
        errorMessage,
        sentAt: null,
      });
    }

    return { sent: false, status: "FAILED", errorMessage };
  }
}

export function buildDedupeKey(
  applicationRef: string,
  template: RegistrationEmailTemplate,
  revision = "v1"
): string {
  return `${applicationRef}:${template}:${revision}`.toUpperCase();
}
