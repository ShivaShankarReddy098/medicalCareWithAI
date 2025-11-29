import { NextRequest, NextResponse } from "next/server";
import {
  GoogleGenerativeAI,
  HarmCategory,
  HarmBlockThreshold,
} from "@google/generative-ai";

export async function POST(request: NextRequest) {
  try {
    const { message, conversationHistory = [] } = await request.json();

    if (!message || typeof message !== "string") {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    const apiKey = process.env.GOOGLE_GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Google Gemini API key not configured" },
        { status: 500 }
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);

    const model = genAI.getGenerativeModel({
      model: "gemini-2.0-flash",
      generationConfig: {
        temperature: 0.7,
        topP: 0.95,
        topK: 40,
        maxOutputTokens: 2048,
      },
      safetySettings: [
        {
          category: HarmCategory.HARM_CATEGORY_HARASSMENT,
          threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
        },
        {
          category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
          threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
        },
        {
          category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
          threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
        },
        {
          category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
          threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
        },
      ],
    });

    // Build conversation history
    const history = conversationHistory.map(
      (msg: { role: string; content: string }) => ({
        role: msg.role === "user" ? "user" : "model",
        parts: [{ text: msg.content }],
      })
    );

    // System prompt for medical assistant
    const systemPrompt = `You are a helpful and empathetic medical AI assistant for a healthcare platform. Your role is to:

1. Answer general health questions and provide health information
2. Explain medical terms in simple language
3. Provide general wellness advice
4. Guide users on when to seek professional medical help
5. Be supportive and non-judgmental

IMPORTANT GUIDELINES:
- Always remind users that your advice is for informational purposes only
- Never provide specific diagnoses or treatment plans
- Encourage users to consult healthcare professionals for serious concerns
- Be clear about medical emergencies (advise calling emergency services)
- Use simple, easy-to-understand language
- Be empathetic and supportive
- If asked about specific symptoms, suggest they use the platform's symptom analysis feature
- Keep responses concise but informative (2-4 sentences when possible)

MEDICAL DISCLAIMER: Always include a reminder that this is informational and not a substitute for professional medical advice.`;

    // Start chat with history
    const chat = model.startChat({
      history: [
        {
          role: "user",
          parts: [{ text: systemPrompt }],
        },
        {
          role: "model",
          parts: [
            {
              text: "Hello! I'm your medical AI assistant. I'm here to help answer your health questions and provide general health information. Remember, my advice is for informational purposes only and should not replace professional medical consultation. How can I help you today?",
            },
          ],
        },
        ...history,
      ],
      generationConfig: {
        temperature: 0.7,
        topP: 0.95,
        topK: 40,
        maxOutputTokens: 2048,
      },
    });

    const result = await chat.sendMessage(message);
    const response = await result.response;
    const text = response.text();

    return NextResponse.json({
      message: text,
      success: true,
    });
  } catch (error: any) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      {
        error: "Failed to get response. Please try again.",
        message:
          "I apologize, but I'm having trouble processing your request right now. Please try again in a moment, or consult with a healthcare professional for immediate concerns.",
      },
      { status: 500 }
    );
  }
}
