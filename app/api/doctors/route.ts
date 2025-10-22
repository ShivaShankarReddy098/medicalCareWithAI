import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Doctor from "@/models/Doctor";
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

    // Get query parameters
    const searchParams = request.nextUrl.searchParams;
    const specialization = searchParams.get("specialization");

    let query = {};
    if (specialization && specialization !== "all") {
      query = { specialization: new RegExp(specialization, "i") };
    }

    const doctors = await Doctor.find(query).sort({ rating: -1 });

    return NextResponse.json({ doctors });
  } catch (error: any) {
    console.error("Error fetching doctors:", error);
    return NextResponse.json(
      { error: "Failed to fetch doctors" },
      { status: 500 }
    );
  }
}

// POST route to seed initial doctor data (for development)
export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    // Check if doctors already exist
    const existingDoctors = await Doctor.countDocuments();
    if (existingDoctors > 0) {
      return NextResponse.json({ message: "Doctors already exist" });
    }

    const sampleDoctors = [
      {
        name: "Dr. Sarah Johnson",
        specialization: "General Physician",
        experience: 12,
        rating: 4.8,
        email: "sarah.johnson@healthcare.com",
        phone: "+1-555-0101",
        availability: ["Mon", "Tue", "Wed", "Thu", "Fri"],
        description:
          "Experienced general physician specializing in preventive care and chronic disease management.",
      },
      {
        name: "Dr. Michael Chen",
        specialization: "Infectious Disease Specialist",
        experience: 15,
        rating: 4.9,
        email: "michael.chen@healthcare.com",
        phone: "+1-555-0102",
        availability: ["Mon", "Wed", "Fri"],
        description:
          "Expert in viral and bacterial infections, with extensive experience in COVID-19 treatment.",
      },
      {
        name: "Dr. Emily Rodriguez",
        specialization: "ENT Specialist",
        experience: 10,
        rating: 4.7,
        email: "emily.rodriguez@healthcare.com",
        phone: "+1-555-0103",
        availability: ["Tue", "Thu", "Sat"],
        description:
          "Specialized in ear, nose, and throat conditions including sinusitis and throat infections.",
      },
      {
        name: "Dr. David Thompson",
        specialization: "Pulmonologist",
        experience: 18,
        rating: 4.9,
        email: "david.thompson@healthcare.com",
        phone: "+1-555-0104",
        availability: ["Mon", "Tue", "Wed", "Thu", "Fri"],
        description:
          "Expert in respiratory diseases including bronchitis, asthma, and lung infections.",
      },
      {
        name: "Dr. Lisa Martinez",
        specialization: "Neurologist",
        experience: 14,
        rating: 4.8,
        email: "lisa.martinez@healthcare.com",
        phone: "+1-555-0105",
        availability: ["Mon", "Wed", "Fri"],
        description:
          "Specializes in neurological disorders including migraines and chronic headaches.",
      },
      {
        name: "Dr. James Wilson",
        specialization: "Gastroenterologist",
        experience: 16,
        rating: 4.7,
        email: "james.wilson@healthcare.com",
        phone: "+1-555-0106",
        availability: ["Tue", "Thu", "Fri"],
        description:
          "Expert in digestive system disorders and gastrointestinal infections.",
      },
      {
        name: "Dr. Amanda Lee",
        specialization: "Allergist",
        experience: 9,
        rating: 4.6,
        email: "amanda.lee@healthcare.com",
        phone: "+1-555-0107",
        availability: ["Mon", "Tue", "Wed", "Thu"],
        description:
          "Specialized in allergies, asthma, and immunology with a focus on seasonal allergies.",
      },
      {
        name: "Dr. Robert Kumar",
        specialization: "Urologist",
        experience: 13,
        rating: 4.8,
        email: "robert.kumar@healthcare.com",
        phone: "+1-555-0108",
        availability: ["Mon", "Wed", "Fri"],
        description:
          "Expert in urinary tract infections and kidney-related conditions.",
      },
    ];

    await Doctor.insertMany(sampleDoctors);

    return NextResponse.json({
      message: "Sample doctors created successfully",
      count: sampleDoctors.length,
    });
  } catch (error: any) {
    console.error("Error creating doctors:", error);
    return NextResponse.json(
      { error: "Failed to create doctors" },
      { status: 500 }
    );
  }
}
