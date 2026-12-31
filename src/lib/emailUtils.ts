import nodemailer from "nodemailer";
import { getCanonicalAppUrl, renderCollegeEmail } from "@/lib/emailTemplate";

interface WelcomeEmailParams {
  email: string;
  fullName: string;
  regNo: string;
  rollNo: string;
  department: string;
  currentSemester: string | number;
}

function getMailTransporter() {
  return nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
      user: process.env.EMAIL_SERVER_USER?.trim(),
      pass: process.env.EMAIL_SERVER_PASSWORD?.replace(/\s+/g, "").trim(),
    },
  });
}

/**
 * Dispatches an official enrollment confirmation email with student credentials
 * and deep links to both the web portal and Android app.
 */
export async function sendWelcomeEmail({
  email,
  fullName,
  regNo,
  rollNo,
  department,
  currentSemester,
}: WelcomeEmailParams): Promise<{ success: boolean; message?: string }> {
  try {
    const transporter = getMailTransporter();
    const portalUrl = getCanonicalAppUrl();
    const loginLink = `${portalUrl}/student/login`;

    await transporter.sendMail({
      from: process.env.EMAIL_FROM || process.env.EMAIL_SERVER_USER,
      to: email.toLowerCase().trim(),
      subject: "Enrollment Confirmed — Welcome to GEC Kishanganj Student Portal",
      html: renderCollegeEmail({
        portalLabel: "Student Portal · Enrollment",
        heading: "Enrollment Confirmed",
        recipientName: fullName,
        accent: "success",
        introHtml:
          "Your account has been officially registered and verified on the <strong>GEC Kishanganj Student Portal</strong>. Below are your primary academic identifiers:",
        details: [
          { label: "University Reg. No.", value: String(regNo), mono: true },
          { label: "Class Roll Number", value: String(rollNo), mono: true },
          { label: "Academic Branch", value: String(department) },
          { label: "Enrolled Semester", value: `Semester ${currentSemester}` },
        ],
        bodyNoteHtml:
          "You can sign in using your registered <strong>Email</strong>, <strong>Roll Number</strong>, or <strong>Registration Number</strong> along with your chosen password.",
        ctaLabel: "Sign In to Student Portal",
        ctaUrl: loginLink,
        appDeepLink: "geckhelpdesk://login",
        appDeepLinkLabel: "Open directly in GECK Android App →",
        footerSecurityNote:
          "Keep your password confidential. If you need assistance with your enrollment record, contact the Admission & Examination Cell.",
      }),
    });

    return { success: true };
  } catch (error: unknown) {
    console.error("[Welcome Email Error]:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Failed to dispatch welcome email.",
    };
  }
}
