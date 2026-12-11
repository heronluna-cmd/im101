
import { randomBytes, createHash } from "crypto";
import pool from "@/lib/db";
import { sendEmail } from "@/lib/email";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return Response.json(
        { success: false, message: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    // Check whether the email belongs to an existing customer.
    const [customers] = await pool.execute(
      "SELECT customer_id, email FROM customer WHERE LOWER(email) = ? LIMIT 1",
      [email]
    );

    // Always return the same response to avoid revealing registered emails.
    const genericResponse = {
      success: true,
      message:
        "If an account exists with that email, a password reset link will be sent.",
    };

    if (customers.length === 0) {
      return Response.json(genericResponse);
    }

    // Invalidate previous unused reset tokens for this email.
    await pool.execute(
      "DELETE FROM password_reset_tokens WHERE LOWER(email) = ?",
      [email]
    );

    // Generate a secure random token and store only its SHA-256 hash.
    const token = randomBytes(32).toString("hex");
    const tokenHash = createHash("sha256").update(token).digest("hex");

    // The reset link expires after 15 minutes.
    await pool.execute(
      `INSERT INTO password_reset_tokens
        (email, token_hash, expires_at)
       VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 15 MINUTE))`,
      [email, tokenHash]
    );

    const appUrl = (
      process.env.APP_URL || "http://localhost:3000"
    ).replace(/\/$/, "");

    const resetLink =
      `${appUrl}/reset-password?token=${encodeURIComponent(token)}`;

    await sendEmail({
      to: customers[0].email,
      subject: "Reset Your Eventique Password",
      text: `You requested a password reset for your Eventique account.

Use this link to reset your password:
${resetLink}

This link expires in 15 minutes. If you did not request this, you can ignore this email.`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 560px; margin: auto; padding: 24px; color: #222;">
          <h2 style="color: #222;">Reset Your Eventique Password</h2>
          <p>We received a request to reset your Eventique account password.</p>
          <p>Click the button below to choose a new password.</p>
          <p style="margin: 28px 0;">
            <a href="${resetLink}"
              style="background: #222; color: white; padding: 13px 22px; text-decoration: none; border-radius: 8px; display: inline-block;">
              Reset Password
            </a>
          </p>
          <p>This link expires in <strong>15 minutes</strong>.</p>
          <p>If you did not request a password reset, you can safely ignore this email.</p>
          <hr style="border: 0; border-top: 1px solid #ddd; margin: 24px 0;">
          <p style="font-size: 12px; color: #777;">Eventique Account Security</p>
        </div>
      `,
    });

    return Response.json(genericResponse);
  } catch (error) {
    console.error("Forgot password API error:", error);

    return Response.json(
      {
        success: false,
        message: "Unable to process your request right now. Please try again.",
      },
      { status: 500 }
    );
  }
}
