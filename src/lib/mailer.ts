import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

const mailFrom =
  process.env.EMAIL_FROM || "College Portal <onboarding@resend.dev>";

if (!process.env.RESEND_API_KEY) {
  console.warn(
    "RESEND_API_KEY is missing. Password reset emails will not work."
  );
}

export async function sendPasswordResetEmail(
  email: string,
  resetUrl: string
) {
  const { data, error } = await resend.emails.send({
    from: mailFrom,
    to: email,
    subject: "Reset Your Student Portal Password",
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <title>Reset Your Password</title>
        </head>

        <body
          style="
            margin: 0;
            padding: 0;
            background-color: #f5f5f5;
            font-family: Arial, Helvetica, sans-serif;
          "
        >
          <div
            style="
              max-width: 600px;
              margin: 40px auto;
              background: #ffffff;
              padding: 32px;
              border-radius: 12px;
              box-sizing: border-box;
            "
          >
            <h2
              style="
                margin-top: 0;
                color: #4f46e5;
                font-size: 24px;
              "
            >
              Student Portal Password Reset
            </h2>

            <p
              style="
                color: #374151;
                font-size: 15px;
                line-height: 1.6;
              "
            >
              We received a request to reset your Student Portal password.
            </p>

            <p
              style="
                color: #374151;
                font-size: 15px;
                line-height: 1.6;
              "
            >
              Click the button below to create a new password.
            </p>

            <div
              style="
                text-align: center;
                margin: 32px 0;
              "
            >
              <a
                href="${resetUrl}"
                style="
                  display: inline-block;
                  background: #4f46e5;
                  color: #ffffff;
                  padding: 14px 24px;
                  text-decoration: none;
                  border-radius: 8px;
                  font-weight: bold;
                  font-size: 15px;
                "
              >
                Reset Password
              </a>
            </div>

            <p
              style="
                color: #6b7280;
                font-size: 14px;
                line-height: 1.6;
              "
            >
              This password reset link will expire in 30 minutes.
            </p>

            <p
              style="
                color: #6b7280;
                font-size: 14px;
                line-height: 1.6;
              "
            >
              If you did not request a password reset, you can safely ignore
              this email. Your password will remain unchanged.
            </p>

            <hr
              style="
                border: none;
                border-top: 1px solid #e5e7eb;
                margin: 28px 0;
              "
            />

            <p
              style="
                color: #9ca3af;
                font-size: 12px;
                line-height: 1.5;
                margin-bottom: 0;
              "
            >
              This is an automated email from the Student Portal. Please do not
              reply directly to this message.
            </p>
          </div>
        </body>
      </html>
    `,
  });

  if (error) {
    console.error("Failed to send password reset email:", error);
    throw new Error(
      error.message || "Unable to send the password reset email."
    );
  }

  return data;
}
