import {
  GoogleGenerativeAI,
  HarmCategory,
  HarmBlockThreshold,
} from "@google/generative-ai";

interface DiseasePrediction {
  name: string;
  confidence: number;
  description: string;
  precautions: string[];
  commonSymptoms: string[];
}

interface GeminiResponse {
  predictions: DiseasePrediction[];
  message: string;
}

export async function analyzeSymptomsWithGemini(
  symptoms: string[],
  temperature?: number,
  durationDays?: number,
  additionalNotes?: string
): Promise<GeminiResponse> {
  try {
    const apiKey = process.env.GOOGLE_GEMINI_API_KEY;

    if (!apiKey) {
      throw new Error("Google Gemini API key not configured");
    }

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

    // Create a comprehensive prompt for medical analysis
    const prompt = `
You are a medical AI assistant. Analyze the following symptoms and provide a medical assessment.

PATIENT SYMPTOMS:
- Symptoms: ${symptoms.join(", ")}
- Body Temperature: ${temperature ? `${temperature}°F` : "Not provided"}
- Duration: ${durationDays} days
- Additional Notes: ${additionalNotes || "None provided"}

Please provide a medical analysis in the following JSON format:

{
  "predictions": [
    {
      "name": "Most likely condition name",
      "confidence": 85,
      "description": "Detailed medical description of the condition",
      "precautions": [
        "Specific precaution 1",
        "Specific precaution 2",
        "Specific precaution 3"
      ],
      "commonSymptoms": [
        "Common symptom 1",
        "Common symptom 2",
        "Common symptom 3"
      ]
    },
    {
      "name": "Alternative condition 1",
      "confidence": 65,
      "description": "Description of alternative condition",
      "precautions": ["Precaution 1", "Precaution 2"],
      "commonSymptoms": ["Symptom 1", "Symptom 2"]
    },
    {
      "name": "Alternative condition 2", 
      "confidence": 45,
      "description": "Description of second alternative",
      "precautions": ["Precaution 1", "Precaution 2"],
      "commonSymptoms": ["Symptom 1", "Symptom 2"]
    }
  ],
  "message": "Analysis complete"
}

IMPORTANT GUIDELINES:
1. Provide 1-3 most likely conditions based on the symptoms
2. Confidence scores should be realistic (20-95%)
3. Include medically accurate descriptions and precautions
4. Consider temperature and duration in your analysis
5. Always recommend consulting a healthcare professional
6. Be conservative with confidence scores for serious conditions
7. Focus on common conditions first, then rare ones
8. Include proper medical disclaimers in descriptions

MEDICAL DISCLAIMER: This analysis is for informational purposes only and should not replace professional medical advice, diagnosis, or treatment.
`;

    // Start a chat session for better conversation handling
    const chatSession = model.startChat({
      generationConfig: {
        temperature: 1,
        topP: 0.95,
        topK: 40,
        maxOutputTokens: 8192,
        responseMimeType: "text/plain",
      },
    });

    const result = await chatSession.sendMessage(prompt);
    const response = await result.response;
    const text = response.text();

    // Parse the JSON response
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error("No JSON found in response");
      }

      const parsedResponse: GeminiResponse = JSON.parse(jsonMatch[0]);

      // Validate the response structure
      if (
        !parsedResponse.predictions ||
        !Array.isArray(parsedResponse.predictions)
      ) {
        throw new Error("Invalid response structure");
      }

      // Ensure all predictions have required fields
      parsedResponse.predictions = parsedResponse.predictions.map((pred) => ({
        name: pred.name || "Unknown Condition",
        confidence: Math.max(20, Math.min(95, pred.confidence || 50)),
        description: pred.description || "No description available",
        precautions: Array.isArray(pred.precautions)
          ? pred.precautions
          : ["Consult a healthcare professional"],
        commonSymptoms: Array.isArray(pred.commonSymptoms)
          ? pred.commonSymptoms
          : symptoms,
      }));

      return parsedResponse;
    } catch (parseError) {
      console.error("Error parsing Gemini response:", parseError);

      // Fallback response if JSON parsing fails
      return {
        predictions: [
          {
            name: "Unable to analyze",
            confidence: 0,
            description:
              "AI analysis temporarily unavailable. Please consult a healthcare professional for proper diagnosis.",
            precautions: ["Consult a healthcare professional immediately"],
            commonSymptoms: symptoms,
          },
        ],
        message: "Analysis failed - please try again or consult a doctor",
      };
    }
  } catch (error) {
    console.error("Gemini API error:", error);

    // Fallback response for API errors
    return {
      predictions: [
        {
          name: "Analysis Unavailable",
          confidence: 0,
          description:
            "AI analysis service is currently unavailable. Please consult a healthcare professional for proper medical assessment.",
          precautions: ["Consult a healthcare professional"],
          commonSymptoms: symptoms,
        },
      ],
      message: "Service temporarily unavailable - please consult a doctor",
    };
  }
}

export default analyzeSymptomsWithGemini;
