
import pool from "@/lib/db";
import bcrypt from "bcryptjs";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const body = await request.json();

    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    // Validate required fields
    if (!email || !password) {
      return Response.json(
        {
          success: false,
          message: "Please enter your email and password.",
        },
        { status: 400 }
      );
    }

    // Find the registered customer
    const [users] = await pool.execute(
      `SELECT customer_id, name, email, password
       FROM customer
       WHERE email = ?
       LIMIT 1`,
      [email]
    );

    if (users.length === 0) {
      return Response.json(
        {
          success: false,
          message: "No account was found with this email address.",
        },
        { status: 401 }
      );
    }

    const user = users[0];

    // Compare entered password with the stored hashed password
    const passwordMatches = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatches) {
      return Response.json(
        {
          success: false,
          message: "Incorrect password.",
        },
        { status: 401 }
      );
    }

    // Login successful
    return Response.json(
      {
        success: true,
        message: "Login successful!",
        user: {
          customerId: user.customer_id,
          name: user.name,
          email: user.email,
        },
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Login API error:", error);

    return Response.json(
      {
        success: false,
        message: "Something went wrong while logging in.",
      },
      { status: 500 }
    );
  }
}
