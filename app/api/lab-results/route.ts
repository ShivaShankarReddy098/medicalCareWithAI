import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import LabResult from "@/models/LabResult";
import { verifyToken } from "@/lib/auth";

// GET - Fetch user's lab results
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

    const labResults = await LabResult.find({ userId: decoded.userId })
      .sort({ testDate: -1 })
      .limit(50);

    return NextResponse.json({ labResults });
  } catch (error: any) {
    console.error("Error fetching lab results:", error);
    return NextResponse.json(
      { error: "Failed to fetch lab results" },
      { status: 500 }
    );
  }
}

// POST - Create new lab result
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
      labName,
      testDate,
      tests,
      notes,
      fileUrl,
      fileName,
    } = await request.json();

    if (!labName || !tests || tests.length === 0) {
      return NextResponse.json(
        { error: "Lab name and tests are required" },
        { status: 400 }
      );
    }

    await dbConnect();

    const labResult = await LabResult.create({
      userId: decoded.userId,
      doctorId,
      doctorName,
      appointmentId,
      labName,
      testDate: testDate ? new Date(testDate) : new Date(),
      tests,
      notes,
      fileUrl,
      fileName,
    });

    return NextResponse.json(
      {
        message: "Lab result created successfully",
        labResult,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error creating lab result:", error);
    return NextResponse.json(
      { error: "Failed to create lab result" },
      { status: 500 }
    );
  }
}
