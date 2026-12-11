
import pool from "@/lib/db";
import bcrypt from "bcryptjs";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const body = await request.json();

    const fullName = String(body.fullName || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const phone = String(body.phone || "").trim();
    const password = String(body.password || "");

    if (!fullName || !email || !password) {
      return Response.json(
        { success: false, message: "Please complete all required fields." },
        { status: 400 }
      );
    }

    if (fullName.length > 100) {
      return Response.json(
        { success: false, message: "Your name must not exceed 100 characters." },
        { status: 400 }
      );
    }

    if (email.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return Response.json(
        { success: false, message: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    if (phone.length > 20) {
      return Response.json(
        { success: false, message: "Your phone number is too long." },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return Response.json(
        { success: false, message: "Password must contain at least 8 characters." },
        { status: 400 }
      );
    }

    const [existingUsers] = await pool.execute(
      "SELECT customer_id FROM customer WHERE email = ? LIMIT 1",
      [email]
    );

    if (existingUsers.length > 0) {
      return Response.json(
        {
          success: false,
          message: "An account with this email address already exists.",
        },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const [result] = await pool.execute(
      `INSERT INTO customer
        (name, contact_number, email, password)
       VALUES (?, ?, ?, ?)`,
      [fullName, phone || null, email, hashedPassword]
    );

    return Response.json(
      {
        success: true,
        message: "Your Eventique account has been created successfully.",
        customerId: result.insertId,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration API error:", error);

    return Response.json(
      {
        success: false,
        message: "Something went wrong while creating your account.",
      },
      { status: 500 }
    );
  }
}
