
import db from "@/lib/db";

// GET: Retrieve all services
export async function GET() {
  try {
    const [services] = await db.query(`
      SELECT
        service_id,
        service_name,
        category,
        price,
        availability_status
      FROM service
      ORDER BY service_id DESC
    `);

    return Response.json({
      success: true,
      services: services.map((service) => ({
        serviceId: service.service_id,
        serviceName: service.service_name,
        category: service.category || "",
        price: Number(service.price),
        availabilityStatus: service.availability_status || "Available",
      })),
    });
  } catch (error) {
    console.error("GET services error:", error);

    return Response.json(
      { success: false, message: "Unable to retrieve services." },
      { status: 500 }
    );
  }
}

// POST: Add a new service
export async function POST(request) {
  try {
    const body = await request.json();

    const serviceName = String(body.serviceName || "").trim();
    const category = String(body.category || "").trim();
    const price = Number(body.price);
    const availabilityStatus = String(
      body.availabilityStatus || "Available"
    ).trim();

    if (!serviceName || !category || body.price === "" || body.price === undefined) {
      return Response.json(
        { success: false, message: "Please complete all required fields." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(price) || price < 0) {
      return Response.json(
        { success: false, message: "Please enter a valid price." },
        { status: 400 }
      );
    }

    if (!["Available", "Unavailable"].includes(availabilityStatus)) {
      return Response.json(
        { success: false, message: "Invalid availability status." },
        { status: 400 }
      );
    }

    const [result] = await db.execute(
      `INSERT INTO service
       (service_name, category, price, availability_status)
       VALUES (?, ?, ?, ?)`,
      [serviceName, category, price, availabilityStatus]
    );

    return Response.json(
      {
        success: true,
        message: "Service added successfully.",
        service: {
          serviceId: result.insertId,
          serviceName,
          category,
          price,
          availabilityStatus,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST services error:", error);

    return Response.json(
      { success: false, message: "Unable to add service." },
      { status: 500 }
    );
  }
}

// PATCH: Update an existing service
export async function PATCH(request) {
  try {
    const body = await request.json();

    const serviceId = Number(body.serviceId);
    const serviceName = String(body.serviceName || "").trim();
    const category = String(body.category || "").trim();
    const price = Number(body.price);
    const availabilityStatus = String(
      body.availabilityStatus || ""
    ).trim();

    if (!Number.isInteger(serviceId) || serviceId <= 0) {
      return Response.json(
        { success: false, message: "Invalid service ID." },
        { status: 400 }
      );
    }

    if (!serviceName || !category || body.price === "" || body.price === undefined) {
      return Response.json(
        { success: false, message: "Please complete all required fields." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(price) || price < 0) {
      return Response.json(
        { success: false, message: "Please enter a valid price." },
        { status: 400 }
      );
    }

    if (!["Available", "Unavailable"].includes(availabilityStatus)) {
      return Response.json(
        { success: false, message: "Invalid availability status." },
        { status: 400 }
      );
    }

    const [result] = await db.execute(
      `UPDATE service
       SET service_name = ?,
           category = ?,
           price = ?,
           availability_status = ?
       WHERE service_id = ?`,
      [serviceName, category, price, availabilityStatus, serviceId]
    );

    if (result.affectedRows === 0) {
      return Response.json(
        { success: false, message: "Service not found." },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      message: "Service updated successfully.",
    });
  } catch (error) {
    console.error("PATCH services error:", error);

    return Response.json(
      { success: false, message: "Unable to update service." },
      { status: 500 }
    );
  }
}

// DELETE: Permanently delete a service if it is not being used
export async function DELETE(request) {
  try {
    const body = await request.json();
    const serviceId = Number(body.serviceId);

    if (!Number.isInteger(serviceId) || serviceId <= 0) {
      return Response.json(
        { success: false, message: "Invalid service ID." },
        { status: 400 }
      );
    }

    const [result] = await db.execute(
      "DELETE FROM service WHERE service_id = ?",
      [serviceId]
    );

    if (result.affectedRows === 0) {
      return Response.json(
        { success: false, message: "Service not found." },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      message: "Service deleted successfully.",
    });
  } catch (error) {
    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      return Response.json(
        {
          success: false,
          message:
            "This service is already connected to a reservation and cannot be deleted. You can mark it as Unavailable instead.",
        },
        { status: 409 }
      );
    }

    console.error("DELETE services error:", error);

    return Response.json(
      { success: false, message: "Unable to delete service." },
      { status: 500 }
    );
  }
}
