import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Appointment from "@/models/Appointment";
import { verifyToken } from "@/lib/auth";

// GET - Fetch user's appointments
export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const decoded = verifyToken(token);

    if (!decoded) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    await dbConnect();

    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get("status");
    const upcoming = searchParams.get("upcoming") === "true";

    let query: any = { userId: decoded.userId };

    if (status) {
      query.status = status;
    }

    if (upcoming) {
      query.appointmentDate = { $gte: new Date() };
    }

    const appointments = await Appointment.find(query)
      .sort({ appointmentDate: 1 })
      .limit(50);

    return NextResponse.json({ appointments });
  } catch (error: any) {
    console.error("Error fetching appointments:", error);
    return NextResponse.json(
      { error: "Failed to fetch appointments" },
      { status: 500 }
    );
  }
}

// POST - Create new appointment
export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const decoded = verifyToken(token);

    if (!decoded) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    const {
      doctorId,
      doctorName,
      doctorSpecialization,
      appointmentDate,
      appointmentTime,
      duration,
      reason,
      notes,
    } = await request.json();

    // Validation
    if (!doctorId || !doctorName || !appointmentDate || !appointmentTime) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Check if appointment date is in the future
    const appointmentDateTime = new Date(
      `${appointmentDate}T${appointmentTime}`
    );
    if (appointmentDateTime < new Date()) {
      return NextResponse.json(
        { error: "Appointment date must be in the future" },
        { status: 400 }
      );
    }

    await dbConnect();

    // Check for conflicting appointments
    const conflictingAppointment = await Appointment.findOne({
      doctorId,
      appointmentDate: new Date(appointmentDate),
      appointmentTime,
      status: { $in: ["pending", "confirmed"] },
    });

    if (conflictingAppointment) {
      return NextResponse.json(
        { error: "This time slot is already booked" },
        { status: 400 }
      );
    }

    const appointment = await Appointment.create({
      userId: decoded.userId,
      doctorId,
      doctorName,
      doctorSpecialization,
      appointmentDate: new Date(appointmentDate),
      appointmentTime,
      duration: duration || 30,
      reason,
      notes,
      status: "pending",
    });

    return NextResponse.json(
      {
        message: "Appointment booked successfully",
        appointment,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error creating appointment:", error);
    return NextResponse.json(
      { error: "Failed to create appointment" },
      { status: 500 }
    );
  }
}
