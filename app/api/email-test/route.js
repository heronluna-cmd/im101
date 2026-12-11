
import { sendEmail, verifyEmailConnection } from "@/lib/email";

export const runtime = "nodejs";

export async function POST() {
  try {
    // Check whether Gmail SMTP is reachable and authenticated.
    await verifyEmailConnection();

    // Send a test email to the configured Gmail account.
    await sendEmail({
      to: process.env.EMAIL_USER,
      subject: "Eventique - Email Configuration Test",
      text: "Congratulations! Your Eventique email configuration is working.",
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2>Eventique Email Test</h2>
          <p>Congratulations!</p>
          <p>Your Eventique application can now send emails successfully.</p>
        </div>
      `,
    });

    return Response.json({
      success: true,
      message: "SMTP connection verified and test email sent successfully.",
    });
  } catch (error) {
    console.error("Email test failed:", error);

    return Response.json(
      {
        success: false,
        message: "Email test failed. Check the development server terminal.",
      },
      { status: 500 }
    );
  }
}
