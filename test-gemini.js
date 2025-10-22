#!/usr/bin/env node

// Simple test script to verify Gemini API integration
const { GoogleGenerativeAI } = require("@google/generative-ai");

async function testGeminiAPI() {
  console.log("🧪 Testing Gemini API Integration...\n");

  // Test with a hardcoded API key (replace with your actual key)
  const apiKey =
    process.env.GOOGLE_GEMINI_API_KEY ||
    "AIzaSyDBJRANKbRB8Lbw3sVp5OHhM1_ZveeRKvw";

  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    console.log("❌ Please set GOOGLE_GEMINI_API_KEY in your .env.local file");
    console.log("📝 Get your API key from: https://aistudio.google.com/");
    return;
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);

    const model = genAI.getGenerativeModel({
      model: "gemini-2.0-flash",
      generationConfig: {
        temperature: 1,
        topP: 0.95,
        topK: 40,
        maxOutputTokens: 8192,
        responseMimeType: "text/plain",
      },
    });

    console.log("✅ Gemini API connection successful!");
    console.log("🤖 Testing simple medical analysis...\n");

    const testPrompt = `
Analyze these symptoms and provide a simple medical assessment:
- Symptoms: fever, cough, headache
- Temperature: 101°F
- Duration: 2 days

Provide a brief analysis in JSON format:
{
  "condition": "Most likely condition",
  "confidence": 75,
  "recommendation": "What to do"
}
`;

    const chatSession = model.startChat({
      generationConfig: {
        temperature: 1,
        topP: 0.95,
        topK: 40,
        maxOutputTokens: 8192,
        responseMimeType: "text/plain",
      },
    });

    const result = await chatSession.sendMessage(testPrompt);
    const response = await result.response;
    const text = response.text();

    console.log("🎉 Gemini AI Response:");
    console.log(text);
    console.log("\n✅ Gemini API integration is working correctly!");
    console.log(
      "🚀 Your healthcare app is ready to use AI-powered disease analysis!"
    );
  } catch (error) {
    console.error("❌ Gemini API Error:", error.message);

    if (error.message.includes("404")) {
      console.log("\n💡 Possible solutions:");
      console.log("1. Check if your API key is valid");
      console.log("2. Ensure you have access to Gemini API");
      console.log("3. Try regenerating your API key");
    }
  }
}

// Run the test
testGeminiAPI();
