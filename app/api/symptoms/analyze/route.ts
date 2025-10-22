import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Symptom from "@/models/Symptom";
import { verifyToken } from "@/lib/auth";
import { predictDisease } from "@/lib/diseasePredictor";

export async function POST(request: NextRequest) {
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

    const { symptoms, temperature, durationDays, additionalNotes } =
      await request.json();

    // Validation
    if (!symptoms || symptoms.length === 0 || !durationDays) {
      return NextResponse.json(
        { error: "Symptoms and duration are required" },
        { status: 400 }
      );
    }

    await dbConnect();

    // Predict disease using Gemini AI
    const predictions = await predictDisease(
      symptoms,
      temperature,
      durationDays,
      additionalNotes
    );

    if (predictions.length === 0) {
      return NextResponse.json({
        message: "No matching diseases found. Please consult a doctor.",
        predictions: [],
      });
    }

    // Save symptom record
    const symptomRecord = await Symptom.create({
      userId: decoded.userId,
      symptoms,
      temperature,
      durationDays,
      additionalNotes,
      predictedDisease: predictions[0].name,
    });

    return NextResponse.json({
      message: "Analysis complete",
      predictions,
      recordId: symptomRecord._id,
    });
  } catch (error: any) {
    console.error("Analysis error:", error);
    return NextResponse.json(
      { error: "Analysis failed. Please try again." },
      { status: 500 }
    );
  }
}
