import nodemailer from "nodemailer";

interface WelcomeEmailParams {
  email: string;
  fullName: string;
  regNo: string;
  rollNo: string;
  department: string;
  currentSemester: string | number;
}

// Reusable Transporter Factory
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
 * Dispatches an enrollment confirmation email with student credentials.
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
    const portalUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://www.geckishanganj.org").replace(/\/+$/, "");
    const loginLink = `${portalUrl}/student/login`;

    await transporter.sendMail({
      from: process.env.EMAIL_FROM || process.env.EMAIL_SERVER_USER,
      to: email.toLowerCase().trim(),
      subject: "Enrollment Confirmed — Welcome to GEC Kishanganj Student Portal",
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 540px; margin: auto; padding: 32px 24px; border: 1px solid #e2e8f0; border-radius: 20px; background-color: #ffffff;">
          
          <div style="margin-bottom: 24px;">
            <span style="font-size: 11px; font-weight: 700; letter-spacing: 0.1em; color: #d97706; text-transform: uppercase;">GOVERNMENT ENGINEERING COLLEGE KISHANGANJ</span>
            <h2 style="color: #0f172a; margin: 4px 0 0 0; font-size: 22px; font-weight: 800;">Enrollment Confirmed</h2>
          </div>

          <p style="color: #334155; font-size: 14px; line-height: 1.6; margin: 0 0 20px 0;">
            Dear <strong>${fullName}</strong>,<br />
            Your account has been officially registered and verified on the GEC Kishanganj Student Portal. Below are your primary academic identifiers:
          </p>

          <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 14px; padding: 16px 20px; margin: 20px 0;">
            <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
              <tr>
                <td style="color: #64748b; padding: 6px 0; width: 45%;">University Reg. No:</td>
                <td style="color: #0f172a; font-weight: 700; font-family: monospace; padding: 6px 0;">${regNo}</td>
              </tr>
              <tr>
                <td style="color: #64748b; padding: 6px 0;">Class Roll Number:</td>
                <td style="color: #0f172a; font-weight: 700; font-family: monospace; padding: 6px 0;">${rollNo}</td>
              </tr>
              <tr>
                <td style="color: #64748b; padding: 6px 0;">Academic Branch:</td>
                <td style="color: #0f172a; font-weight: 600; padding: 6px 0;">${department}</td>
              </tr>
              <tr>
                <td style="color: #64748b; padding: 6px 0;">Enrolled Semester:</td>
                <td style="color: #0f172a; font-weight: 600; padding: 6px 0;">Semester ${currentSemester}</td>
              </tr>
            </table>
          </div>

          <p style="color: #475569; font-size: 13px; line-height: 1.6; margin: 0 0 24px 0;">
            You can now log in using your registered Email, Roll Number, or Registration Number alongside your chosen password.
          </p>

          <div style="text-align: center; margin: 28px 0;">
            <a href="${loginLink}" style="background-color: #d97706; color: #ffffff; text-decoration: none; padding: 12px 28px; border-radius: 12px; font-weight: 700; font-size: 13px; letter-spacing: 0.05em; display: inline-block;">
              Sign In to Student Portal
            </a>
          </div>

          <p style="color: #94a3b8; font-size: 11px; line-height: 1.5; margin: 24px 0 0 0; border-top: 1px solid #f1f5f9; padding-top: 16px;">
            This is an automated administrative notification. Please do not reply directly to this email. For assistance, contact the institutional examination and admission cell.
          </p>
        </div>
      `,
    });

    return { success: true };
  } catch (error: any) {
    console.error("[Welcome Email Error]:", error);
    return {
      success: false,
      message: error?.message || "Failed to dispatch welcome email.",
    };
  }
}