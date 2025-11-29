import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Prescription from "@/models/Prescription";
import { verifyToken } from "@/lib/auth";

// GET - Fetch user's prescriptions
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

    let query: any = { userId: decoded.userId };

    if (status) {
      query.status = status;
    }

    const prescriptions = await Prescription.find(query)
      .sort({ issueDate: -1 })
      .limit(50);

    return NextResponse.json({
      prescriptions: prescriptions || [],
      count: prescriptions.length,
    });
  } catch (error: any) {
    console.error("Error fetching prescriptions:", error);
    return NextResponse.json(
      { error: "Failed to fetch prescriptions" },
      { status: 500 }
    );
  }
}

// POST - Create new prescription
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
      appointmentId,
      medications,
      diagnosis,
      notes,
      expiryDate,
      refillsRemaining,
    } = await request.json();

    if (!doctorId || !doctorName || !medications || medications.length === 0) {
      return NextResponse.json(
        { error: "Doctor information and medications are required" },
        { status: 400 }
      );
    }

    await dbConnect();

    const prescription = await Prescription.create({
      userId: decoded.userId,
      doctorId,
      doctorName,
      appointmentId,
      medications,
      diagnosis,
      notes,
      expiryDate: expiryDate ? new Date(expiryDate) : undefined,
      refillsRemaining: refillsRemaining || 0,
      status: "active",
    });

    return NextResponse.json(
      {
        message: "Prescription created successfully",
        prescription,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error creating prescription:", error);
    return NextResponse.json(
      { error: "Failed to create prescription" },
      { status: 500 }
    );
  }
}
