import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Symptom from "@/models/Symptom";
import { verifyToken } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    // Verify authentication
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

    // Get user's previous symptom analyses, sorted by most recent first
    const symptoms = await Symptom.find({ userId: decoded.userId })
      .sort({ createdAt: -1 })
      .limit(10); // Limit to last 10 analyses

    return NextResponse.json({
      symptoms,
      count: symptoms.length,
    });
  } catch (error: any) {
    console.error("Error fetching symptoms:", error);
    return NextResponse.json(
      { error: "Failed to fetch previous analyses" },
      { status: 500 }
    );
  }
}
