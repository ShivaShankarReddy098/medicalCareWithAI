#!/usr/bin/env node

// Direct API check to see what models are available
const https = require("https");

async function checkAPIDirectly() {
  console.log("🔍 Checking Gemini API directly...\n");

  const apiKey =
    process.env.GOOGLE_GEMINI_API_KEY ||
    "AIzaSyDBJRANKbRB8Lbw3sVp5OHhM1_ZveeRKvw";

  // Check available models
  const modelsUrl = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;

  try {
    const response = await fetch(modelsUrl);
    const data = await response.json();

    console.log("📋 Available Models:");
    if (data.models) {
      data.models.forEach((model) => {
        console.log(
          `- ${model.name} (${model.displayName || "No display name"})`
        );
      });
    } else {
      console.log("No models found or error:", data);
    }

    // Try a simple test with the first available model
    if (data.models && data.models.length > 0) {
      const firstModel = data.models[0].name;
      console.log(`\n🤖 Testing with model: ${firstModel}`);

      const testUrl = `https://generativelanguage.googleapis.com/v1beta/${firstModel}:generateContent?key=${apiKey}`;

      const testResponse = await fetch(testUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: "Hello, how are you?",
                },
              ],
            },
          ],
        }),
      });

      const testData = await testResponse.json();

      if (testData.candidates && testData.candidates[0]) {
        console.log(
          "✅ Success! Response:",
          testData.candidates[0].content.parts[0].text
        );
      } else {
        console.log("❌ Test failed:", testData);
      }
    }
  } catch (error) {
    console.error("❌ Error:", error.message);
  }
}

checkAPIDirectly();
