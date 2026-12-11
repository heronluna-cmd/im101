
import { NextResponse } from "next/server";
import pool from "@/lib/db";

const ALLOWED_METHODS = [
  "Cash",
  "GCash",
  "Bank Transfer",
  "Credit Card",
];

const ALLOWED_STATUSES = [
  "Completed",
  "Pending",
  "Failed",
];

function getPaymentId(value) {
  const input = String(value || "").trim();

  if (/^PAY-\d{6}$/i.test(input)) {
    return Number(input.slice(4));
  }

  const id = Number(input);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function validatePayment(body) {
  const amount = Number(body.amount);
  const paymentDate = String(body.paymentDate || "");
  const paymentMethod = String(body.paymentMethod || "");
  const transactionStatus = String(body.transactionStatus || "");

  if (!Number.isFinite(amount) || amount <= 0) {
    return { error: "Enter a valid payment amount." };
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(paymentDate)) {
    return { error: "Enter a valid payment date." };
  }

  const parsedDate = new Date(`${paymentDate}T00:00:00Z`);

  if (
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== paymentDate
  ) {
    return { error: "Enter a valid calendar date." };
  }

  if (!ALLOWED_METHODS.includes(paymentMethod)) {
    return { error: "Select a valid payment method." };
  }

  if (!ALLOWED_STATUSES.includes(transactionStatus)) {
    return { error: "Select a valid transaction status." };
  }

  return {
    amount,
    paymentDate,
    paymentMethod,
    transactionStatus,
  };
}

/* ---------- GET PAYMENTS ---------- */

export async function GET() {
  try {
    const [rows] = await pool.query(`
      SELECT
        p.payment_id,
        p.reservation_id,
        DATE_FORMAT(p.payment_date, '%Y-%m-%d') AS payment_date,
        p.amount_paid,
        p.payment_method,
        p.transaction_status,
        c.name AS customer_name
      FROM payment p
      INNER JOIN reservation r
        ON p.reservation_id = r.reservation_id
      INNER JOIN customer c
        ON r.customer_id = c.customer_id
      ORDER BY p.payment_id DESC
    `);

    const payments = rows.map((row) => ({
      paymentId: `PAY-${String(row.payment_id).padStart(6, "0")}`,
      reservationId: row.reservation_id,
      customerName: row.customer_name,
      paymentDate: row.payment_date || "",
      amount: Number(row.amount_paid),
      paymentMethod: row.payment_method || "—",
      transactionStatus: row.transaction_status || "Pending",
    }));

    return NextResponse.json({
      success: true,
      payments,
    });
  } catch (error) {
    console.error("Loading payments failed:", error);

    return NextResponse.json(
      { success: false, message: "Unable to load payment records." },
      { status: 500 }
    );
  }
}

/* ---------- ADD PAYMENT ---------- */

export async function POST(request) {
  try {
    const body = await request.json();
    const reservationId = Number(body.reservationId);

    if (!Number.isInteger(reservationId) || reservationId < 1) {
      return NextResponse.json(
        { success: false, message: "Enter a valid reservation ID." },
        { status: 400 }
      );
    }

    const validated = validatePayment(body);

    if (validated.error) {
      return NextResponse.json(
        { success: false, message: validated.error },
        { status: 400 }
      );
    }

    const [reservations] = await pool.execute(
      `SELECT reservation_id FROM reservation WHERE reservation_id = ?`,
      [reservationId]
    );

    if (reservations.length === 0) {
      return NextResponse.json(
        { success: false, message: "Reservation not found." },
        { status: 404 }
      );
    }

    const [result] = await pool.execute(
      `INSERT INTO payment
        (reservation_id, payment_date, amount_paid, payment_method, transaction_status)
       VALUES (?, ?, ?, ?, ?)`,
      [
        reservationId,
        validated.paymentDate,
        validated.amount,
        validated.paymentMethod,
        validated.transactionStatus,
      ]
    );

    return NextResponse.json(
      {
        success: true,
        message: "Payment recorded successfully.",
        payment: {
          paymentId: `PAY-${String(result.insertId).padStart(6, "0")}`,
          reservationId,
          ...validated,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Adding payment failed:", error);

    return NextResponse.json(
      { success: false, message: "Unable to save payment." },
      { status: 500 }
    );
  }
}

/* ---------- EDIT PAYMENT ---------- */

export async function PATCH(request) {
  try {
    const body = await request.json();
    const paymentId = getPaymentId(body.paymentId || body.id);

    if (!paymentId) {
      return NextResponse.json(
        { success: false, message: "Enter a valid payment ID." },
        { status: 400 }
      );
    }

    const validated = validatePayment(body);

    if (validated.error) {
      return NextResponse.json(
        { success: false, message: validated.error },
        { status: 400 }
      );
    }

    const [existing] = await pool.execute(
      `SELECT payment_id FROM payment WHERE payment_id = ?`,
      [paymentId]
    );

    if (existing.length === 0) {
      return NextResponse.json(
        { success: false, message: "Payment record not found." },
        { status: 404 }
      );
    }

    await pool.execute(
      `UPDATE payment
       SET payment_date = ?,
           amount_paid = ?,
           payment_method = ?,
           transaction_status = ?
       WHERE payment_id = ?`,
      [
        validated.paymentDate,
        validated.amount,
        validated.paymentMethod,
        validated.transactionStatus,
        paymentId,
      ]
    );

    return NextResponse.json({
      success: true,
      message: "Payment updated successfully.",
      payment: {
        paymentId: `PAY-${String(paymentId).padStart(6, "0")}`,
        ...validated,
      },
    });
  } catch (error) {
    console.error("Updating payment failed:", error);

    return NextResponse.json(
      { success: false, message: "Unable to update payment." },
      { status: 500 }
    );
  }
}

/* ---------- DELETE PAYMENT ---------- */

export async function DELETE(request) {
  try {
    const body = await request.json();
    const paymentId = getPaymentId(body.paymentId || body.id);

    if (!paymentId) {
      return NextResponse.json(
        { success: false, message: "Enter a valid payment ID." },
        { status: 400 }
      );
    }

    const [result] = await pool.execute(
      `DELETE FROM payment WHERE payment_id = ?`,
      [paymentId]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { success: false, message: "Payment record not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Payment deleted successfully.",
      paymentId: `PAY-${String(paymentId).padStart(6, "0")}`,
    });
  } catch (error) {
    console.error("Deleting payment failed:", error);

    return NextResponse.json(
      { success: false, message: "Unable to delete payment." },
      { status: 500 }
    );
  }
}
