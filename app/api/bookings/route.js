
import pool from "@/lib/db";

export const runtime = "nodejs";

const ALLOWED_STATUSES = [
  "Confirmed",
  "Pending",
  "Cancelled",
  "Completed",
];

function getReservationId(body) {
  const raw = body.reservationId ?? body.id;

  if (raw === undefined || raw === null) return null;

  const id = Number(String(raw).replace(/^BK-/, ""));

  return Number.isInteger(id) && id > 0 ? id : null;
}

function parseDetails(raw) {
  try {
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

/* ---------- GET: Retrieve bookings ---------- */

export async function GET() {
  try {
    const [rows] = await pool.execute(`
      SELECT
        r.reservation_id,
        r.customer_id,
        r.employee_id,
        DATE_FORMAT(r.event_date, '%Y-%m-%d') AS event_date,
        r.event_time,
        r.total_amount,
        r.status,
        r.is_archived,
        c.name AS customer_name,
        c.email AS customer_email,
        s.service_name,
        s.service_id,
        rd.detail
      FROM reservation r
      INNER JOIN customer c
        ON r.customer_id = c.customer_id
      LEFT JOIN reservation_detail rd
        ON r.reservation_id = rd.reservation_id
      LEFT JOIN service s
        ON rd.service_id = s.service_id
      ORDER BY r.reservation_id DESC
    `);

    const bookings = rows.map((row) => {
      const details = parseDetails(row.detail);

      return {
        id: `BK-${String(row.reservation_id).padStart(6, "0")}`,
        reservationId: row.reservation_id,
        customerId: row.customer_id,
        employeeId: row.employee_id,
        title: details.eventName || row.service_name || "Reservation",
        type: details.eventType || "Other",
        name: details.customerName || row.customer_name,
        email: row.customer_email,
        date: row.event_date,
        startTime: row.event_time,
        endTime: details.eventEndTime || "",
        location: details.location || "Eventique Hall",
        tickets: Number(details.guestCount) || 1,
        unit: "Guest",
        status: row.status || "Pending",
        totalAmount: Number(row.total_amount) || 0,
        description: details.description || "",
        archived: Boolean(row.is_archived),
      };
    });

    return Response.json({ success: true, bookings });
  } catch (error) {
    console.error("Bookings retrieval failed:", error);

    return Response.json(
      { success: false, message: "Unable to retrieve bookings." },
      { status: 500 }
    );
  }
}

/* ---------- PATCH: Edit, archive, or restore ---------- */

export async function PATCH(request) {
  const connection = await pool.getConnection();

  try {
    const body = await request.json();
    const reservationId = getReservationId(body);

    if (!reservationId) {
      return Response.json(
        { success: false, message: "Invalid booking ID." },
        { status: 400 }
      );
    }

    // Archive or restore
    if (typeof body.archived === "boolean") {
      const [result] = await connection.execute(
        `UPDATE reservation
         SET is_archived = ?
         WHERE reservation_id = ?`,
        [body.archived ? 1 : 0, reservationId]
      );

      if (result.affectedRows === 0) {
        return Response.json(
          { success: false, message: "Booking not found." },
          { status: 404 }
        );
      }

      return Response.json({
        success: true,
        message: body.archived
          ? "Booking archived successfully."
          : "Booking restored successfully.",
      });
    }

    // Validate edit fields
    const {
      title,
      name,
      date,
      startTime,
      endTime,
      location,
      tickets,
      status,
    } = body;

    if (
      !title?.trim() ||
      !name?.trim() ||
      !date ||
      !startTime ||
      !Number.isInteger(Number(tickets)) ||
      Number(tickets) < 1 ||
      !ALLOWED_STATUSES.includes(status)
    ) {
      return Response.json(
        { success: false, message: "Please provide valid booking details." },
        { status: 400 }
      );
    }

    if (endTime && endTime <= startTime) {
      return Response.json(
        { success: false, message: "End time must be after start time." },
        { status: 400 }
      );
    }

    await connection.beginTransaction();

    const [rows] = await connection.execute(
      `SELECT detail
       FROM reservation_detail
       WHERE reservation_id = ?
       LIMIT 1`,
      [reservationId]
    );

    if (rows.length === 0) {
      await connection.rollback();

      return Response.json(
        { success: false, message: "Booking details not found." },
        { status: 404 }
      );
    }

    const details = parseDetails(rows[0].detail);

    details.eventName = title.trim();
    details.customerName = name.trim();
    details.eventEndTime = endTime || "";
    details.guestCount = Number(tickets);
    details.location = location?.trim() || "Eventique Hall";

    await connection.execute(
      `UPDATE reservation
       SET event_date = ?,
           event_time = ?,
           status = ?
       WHERE reservation_id = ?`,
      [date, startTime, status, reservationId]
    );

    await connection.execute(
      `UPDATE reservation_detail
       SET detail = ?
       WHERE reservation_id = ?`,
      [JSON.stringify(details), reservationId]
    );

    await connection.commit();

    return Response.json({
      success: true,
      message: "Booking updated successfully.",
    });
  } catch (error) {
    await connection.rollback();
    console.error("Booking update failed:", error);

    return Response.json(
      { success: false, message: "Unable to update booking." },
      { status: 500 }
    );
  } finally {
    connection.release();
  }
}

/* ---------- DELETE: Permanently delete ---------- */

export async function DELETE(request) {
  const connection = await pool.getConnection();

  try {
    const body = await request.json();
    const reservationId = getReservationId(body);

    if (!reservationId) {
      return Response.json(
        { success: false, message: "Invalid booking ID." },
        { status: 400 }
      );
    }

    await connection.beginTransaction();

    const [rows] = await connection.execute(
      `SELECT reservation_id
       FROM reservation
       WHERE reservation_id = ?`,
      [reservationId]
    );

    if (rows.length === 0) {
      await connection.rollback();

      return Response.json(
        { success: false, message: "Booking not found." },
        { status: 404 }
      );
    }

    // Remove related records before deleting the reservation.
    await connection.execute(
      `DELETE FROM payment WHERE reservation_id = ?`,
      [reservationId]
    );

    await connection.execute(
      `DELETE FROM reservation_detail WHERE reservation_id = ?`,
      [reservationId]
    );

    await connection.execute(
      `DELETE FROM reservation WHERE reservation_id = ?`,
      [reservationId]
    );

    await connection.commit();

    return Response.json({
      success: true,
      message: "Booking permanently deleted.",
    });
  } catch (error) {
    await connection.rollback();
    console.error("Booking deletion failed:", error);

    return Response.json(
      { success: false, message: "Unable to delete booking." },
      { status: 500 }
    );
  } finally {
    connection.release();
  }
}
