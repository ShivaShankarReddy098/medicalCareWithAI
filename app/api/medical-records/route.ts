import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import MedicalRecord from "@/models/MedicalRecord";
import { verifyToken } from "@/lib/auth";

// GET - Fetch user's medical records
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
    const recordType = searchParams.get("type");

    let query: any = { userId: decoded.userId };

    if (recordType) {
      query.recordType = recordType;
    }

    const records = await MedicalRecord.find(query)
      .sort({ date: -1 })
      .limit(100);

    return NextResponse.json({
      records: records || [],
      count: records.length,
    });
  } catch (error: any) {
    console.error("Error fetching medical records:", error);
    return NextResponse.json(
      { error: "Failed to fetch medical records" },
      { status: 500 }
    );
  }
}

// POST - Create new medical record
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
      recordType,
      title,
      description,
      date,
      doctorName,
      doctorId,
      fileUrl,
      fileName,
      metadata,
    } = await request.json();

    if (!recordType || !title) {
      return NextResponse.json(
        { error: "Record type and title are required" },
        { status: 400 }
      );
    }

    await dbConnect();

    const record = await MedicalRecord.create({
      userId: decoded.userId,
      recordType,
      title,
      description,
      date: date ? new Date(date) : new Date(),
      doctorName,
      doctorId,
      fileUrl,
      fileName,
      metadata,
    });

    return NextResponse.json(
      {
        message: "Medical record created successfully",
        record,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error creating medical record:", error);
    return NextResponse.json(
      { error: "Failed to create medical record" },
      { status: 500 }
    );
  }
}
