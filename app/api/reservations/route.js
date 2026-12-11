
import pool from "@/lib/db";

export const runtime = "nodejs";

export async function POST(request) {
  let connection;

  try {
    const body = await request.json();

    const {
      name,
      phone,
      email,
      date,
      startTime,
      endTime,
      serviceType,
      guests,
      description,
      packageId,
    } = body;

    // 1. Validate required fields.
    if (
      !name ||
      !phone ||
      !email ||
      !date ||
      !startTime ||
      !endTime ||
      !serviceType ||
      !guests ||
      !packageId
    ) {
      return Response.json(
        {
          success: false,
          message: "Please complete all required fields.",
        },
        { status: 400 }
      );
    }

    const guestCount = Number(guests);
    const selectedPackageId = Number(packageId);

    // Accept any valid positive service ID.
    if (
      !Number.isInteger(guestCount) ||
      guestCount < 1 ||
      !Number.isInteger(selectedPackageId) ||
      selectedPackageId < 1
    ) {
      return Response.json(
        {
          success: false,
          message: "Invalid guest count or package selection.",
        },
        { status: 400 }
      );
    }

    if (endTime <= startTime) {
      return Response.json(
        {
          success: false,
          message: "The event end time must be later than its start time.",
        },
        { status: 400 }
      );
    }

    // 2. Connect to MySQL.
    connection = await pool.getConnection();

    await connection.beginTransaction();

    // 3. Find the registered customer.
    const [customers] = await connection.execute(
      `SELECT customer_id, name, email
       FROM customer
       WHERE email = ?
       LIMIT 1`,
      [email.trim()]
    );

    if (customers.length === 0) {
      await connection.rollback();

      return Response.json(
        {
          success: false,
          message:
            "Please log in using your registered account before making a reservation.",
        },
        { status: 404 }
      );
    }

    const customer = customers[0];

    // 4. Verify that the selected service exists and is available.
    const [services] = await connection.execute(
      `SELECT service_id, service_name, price
       FROM service
       WHERE service_id = ?
       AND availability_status = 'Available'
       LIMIT 1`,
      [selectedPackageId]
    );

    if (services.length === 0) {
      await connection.rollback();

      return Response.json(
        {
          success: false,
          message: "The selected package is unavailable.",
        },
        { status: 400 }
      );
    }

    const selectedService = services[0];

    // 5. Verify the default employee exists.
    const [employees] = await connection.execute(
      `SELECT employee_id
       FROM employee
       WHERE employee_id = 1
       LIMIT 1`
    );

    if (employees.length === 0) {
      await connection.rollback();

      return Response.json(
        {
          success: false,
          message:
            "No employee is currently assigned to handle reservations.",
        },
        { status: 500 }
      );
    }

    // 6. Save the reservation.
    const [reservationResult] = await connection.execute(
      `INSERT INTO reservation (
        customer_id,
        employee_id,
        reservation_date,
        event_date,
        event_time,
        total_amount,
        status
      )
      VALUES (?, ?, CURDATE(), ?, ?, ?, 'Pending')`,
      [
        customer.customer_id,
        employees[0].employee_id,
        date,
        startTime,
        selectedService.price,
      ]
    );

    const reservationId = reservationResult.insertId;

    // 7. Save the selected service and additional event information.
    const reservationDetails = JSON.stringify({
      customerName: name.trim(),
      phone: phone.trim(),
      eventType: serviceType,
      eventEndTime: endTime,
      guestCount,
      description: description || "",
    });

    await connection.execute(
      `INSERT INTO reservation_detail (
        reservation_id,
        service_id,
        detail
      )
      VALUES (?, ?, ?)`,
      [
        reservationId,
        selectedService.service_id,
        reservationDetails,
      ]
    );

    // 8. Complete the transaction.
    await connection.commit();

    return Response.json(
      {
        success: true,
        message: "Your reservation has been submitted successfully.",
        reservation: {
          reservationId,
          customerId: customer.customer_id,
          serviceId: selectedService.service_id,
          serviceName: selectedService.service_name,
          totalAmount: Number(selectedService.price),
          status: "Pending",
        },
      },
      { status: 201 }
    );
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    console.error("Reservation creation failed:", error);

    return Response.json(
      {
        success: false,
        message: "Unable to submit your reservation. Please try again.",
      },
      { status: 500 }
    );
  } finally {
    if (connection) {
      connection.release();
    }
  }
}
