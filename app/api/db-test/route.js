
import pool from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  try {
    const [rows] = await pool.query(
      "SELECT DATABASE() AS databaseName, VERSION() AS mysqlVersion"
    );

    return Response.json({
      success: true,
      message: "Successfully connected to Eventique MySQL database!",
      database: rows[0].databaseName,
      mysqlVersion: rows[0].mysqlVersion,
    });
  } catch (error) {
    console.error("Database connection error:", error);

    return Response.json(
      {
        success: false,
        message: "Unable to connect to the Eventique database.",
      },
      { status: 500 }
    );
  }
}
