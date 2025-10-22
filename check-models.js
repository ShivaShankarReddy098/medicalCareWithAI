#!/usr/bin/env node

// Script to check available Gemini models
const { GoogleGenerativeAI } = require("@google/generative-ai");

async function checkAvailableModels() {
  console.log("🔍 Checking available Gemini models...\n");

  const apiKey =
    process.env.GOOGLE_GEMINI_API_KEY ||
    "AIzaSyDBJRANKbRB8Lbw3sVp5OHhM1_ZveeRKvw";

  try {
    const genAI = new GoogleGenerativeAI(apiKey);

    // List available models
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    console.log("✅ API connection successful!");
    console.log("🤖 Testing with gemini-pro model...\n");

    // Try a simple test
    const result = await model.generateContent("Hello, how are you?");
    const response = await result.response;
    const text = response.text();

    console.log("🎉 Success! Model response:");
    console.log(text);
    console.log("\n✅ gemini-pro model is working correctly!");
  } catch (error) {
    console.error("❌ Error:", error.message);

    // Try alternative models
    const alternativeModels = [
      "gemini-1.5-pro",
      "gemini-1.5-flash",
      "gemini-1.0-pro",
      "gemini-pro-vision",
    ];

    console.log("\n🔄 Trying alternative models...\n");

    for (const modelName of alternativeModels) {
      try {
        console.log(`Testing ${modelName}...`);
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent("Test");
        console.log(`✅ ${modelName} - SUCCESS!`);
        break;
      } catch (err) {
        console.log(`❌ ${modelName} - Failed: ${err.message}`);
      }
    }
  }
}

checkAvailableModels();
