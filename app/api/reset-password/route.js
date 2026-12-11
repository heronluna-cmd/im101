
import { createHash } from "crypto";
import bcrypt from "bcryptjs";
import pool from "@/lib/db";

export const runtime = "nodejs";

// Check whether a reset link is valid.
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get("token");

    if (!token) {
      return Response.json({
        success: true,
        valid: false,
        message: "Invalid or missing reset link.",
      });
    }

    const tokenHash = createHash("sha256")
      .update(token)
      .digest("hex");

    const [rows] = await pool.execute(
      `SELECT id
       FROM password_reset_tokens
       WHERE token_hash = ?
         AND expires_at > NOW()
         AND used_at IS NULL
       LIMIT 1`,
      [tokenHash]
    );

    return Response.json({
      success: true,
      valid: rows.length > 0,
      message:
        rows.length > 0
          ? "Reset link is valid."
          : "This reset link is invalid, expired, or already used.",
    });
  } catch (error) {
    console.error("Reset token validation error:", error);

    return Response.json(
      {
        success: false,
        valid: false,
        message: "Unable to validate the reset link.",
      },
      { status: 500 }
    );
  }
}

// Update the customer's password using a valid reset token.
export async function POST(request) {
  let connection;

  try {
    const body = await request.json();

    const token = String(body.token || "");
    const password = String(body.password || "");

    if (!token) {
      return Response.json(
        { success: false, message: "Invalid reset link." },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return Response.json(
        {
          success: false,
          message: "Password must contain at least 8 characters.",
        },
        { status: 400 }
      );
    }

    if (password.length > 72) {
      return Response.json(
        {
          success: false,
          message: "Password must not exceed 72 characters.",
        },
        { status: 400 }
      );
    }

    const tokenHash = createHash("sha256")
      .update(token)
      .digest("hex");

    const hashedPassword = await bcrypt.hash(password, 10);

    connection = await pool.getConnection();
    await connection.beginTransaction();

    // Lock the token record to prevent simultaneous reuse.
    const [tokens] = await connection.execute(
      `SELECT id, email
       FROM password_reset_tokens
       WHERE token_hash = ?
         AND expires_at > NOW()
         AND used_at IS NULL
       LIMIT 1
       FOR UPDATE`,
      [tokenHash]
    );

    if (tokens.length === 0) {
      await connection.rollback();

      return Response.json(
        {
          success: false,
          message: "This reset link is invalid, expired, or already used.",
        },
        { status: 400 }
      );
    }

    const email = tokens[0].email;

    // Update the password in the customer table.
    const [result] = await connection.execute(
      `UPDATE customer
       SET password = ?
       WHERE LOWER(email) = ?`,
      [hashedPassword, email.toLowerCase()]
    );

    if (result.affectedRows === 0) {
      await connection.rollback();

      return Response.json(
        {
          success: false,
          message: "Unable to find the account associated with this link.",
        },
        { status: 404 }
      );
    }

    // Mark the token as used so it cannot be reused.
    await connection.execute(
      `UPDATE password_reset_tokens
       SET used_at = NOW()
       WHERE id = ?`,
      [tokens[0].id]
    );

    await connection.commit();

    return Response.json({
      success: true,
      message: "Your password has been reset successfully.",
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    console.error("Password reset API error:", error);

    return Response.json(
      {
        success: false,
        message: "Unable to reset your password. Please try again.",
      },
      { status: 500 }
    );
  } finally {
    if (connection) {
      connection.release();
    }
  }
}
