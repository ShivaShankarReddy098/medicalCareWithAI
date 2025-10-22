// Disease prediction logic using Google Gemini AI
// This provides much more accurate analysis than keyword matching

import { analyzeSymptomsWithGemini } from "./geminiService";

interface DiseaseInfo {
  name: string;
  confidence: number;
  description: string;
  precautions: string[];
  commonSymptoms: string[];
}

const diseaseDatabase: Record<
  string,
  {
    keywords: string[];
    tempRange?: [number, number];
    description: string;
    precautions: string[];
    commonSymptoms: string[];
  }
> = {
  "Common Cold": {
    keywords: [
      "runny nose",
      "cough",
      "sneeze",
      "sore throat",
      "congestion",
      "cold",
      "sneezing",
    ],
    tempRange: [98, 100],
    description:
      "The common cold is a viral infection of your nose and throat. It's usually harmless and symptoms typically resolve within 7-10 days.",
    precautions: [
      "Get plenty of rest",
      "Stay hydrated - drink lots of fluids",
      "Use saline nasal drops",
      "Gargle with salt water",
      "Avoid spreading - cover your mouth when coughing",
    ],
    commonSymptoms: [
      "Runny nose",
      "Sore throat",
      "Cough",
      "Congestion",
      "Sneezing",
      "Mild fever",
    ],
  },
  "Influenza (Flu)": {
    keywords: [
      "fever",
      "chills",
      "muscle ache",
      "fatigue",
      "cough",
      "headache",
      "body pain",
      "weakness",
      "flu",
    ],
    tempRange: [100, 104],
    description:
      "Influenza is a viral infection that attacks your respiratory system. It's more severe than the common cold and can lead to serious complications.",
    precautions: [
      "Rest and get plenty of sleep",
      "Drink plenty of fluids",
      "Take antiviral medications if prescribed",
      "Stay home to avoid spreading",
      "Use pain relievers for aches and fever",
      "Seek medical attention if symptoms worsen",
    ],
    commonSymptoms: [
      "High fever",
      "Chills",
      "Muscle aches",
      "Cough",
      "Congestion",
      "Headaches",
      "Fatigue",
    ],
  },
  "COVID-19": {
    keywords: [
      "fever",
      "dry cough",
      "loss of taste",
      "loss of smell",
      "difficulty breathing",
      "fatigue",
      "covid",
      "coronavirus",
    ],
    tempRange: [99, 104],
    description:
      "COVID-19 is a respiratory illness caused by the SARS-CoV-2 virus. Symptoms can range from mild to severe and may appear 2-14 days after exposure.",
    precautions: [
      "Self-isolate immediately",
      "Get tested for COVID-19",
      "Monitor oxygen levels",
      "Rest and stay hydrated",
      "Take medications as prescribed by doctor",
      "Seek emergency care if breathing difficulty worsens",
      "Wear a mask around others",
    ],
    commonSymptoms: [
      "Fever",
      "Dry cough",
      "Loss of taste/smell",
      "Fatigue",
      "Difficulty breathing",
      "Body aches",
    ],
  },
  "Seasonal Allergies": {
    keywords: [
      "sneezing",
      "itchy eyes",
      "runny nose",
      "watery eyes",
      "nasal congestion",
      "allergy",
      "allergies",
    ],
    tempRange: [98, 99],
    description:
      "Seasonal allergies occur when your immune system overreacts to outdoor allergens like pollen, causing cold-like symptoms.",
    precautions: [
      "Stay indoors when pollen count is high",
      "Use air purifiers",
      "Take antihistamines",
      "Keep windows closed",
      "Shower after being outdoors",
      "Use saline nasal rinse",
    ],
    commonSymptoms: [
      "Sneezing",
      "Runny nose",
      "Itchy eyes",
      "Congestion",
      "Watery eyes",
      "Postnasal drip",
    ],
  },
  "Strep Throat": {
    keywords: [
      "sore throat",
      "painful swallowing",
      "swollen tonsils",
      "fever",
      "red throat",
      "throat pain",
    ],
    tempRange: [100, 103],
    description:
      "Strep throat is a bacterial infection that causes inflammation and pain in the throat. It requires antibiotic treatment.",
    precautions: [
      "Take prescribed antibiotics completely",
      "Rest your voice",
      "Drink warm liquids",
      "Gargle with salt water",
      "Stay hydrated",
      "Avoid sharing utensils",
      "Replace your toothbrush after 24 hours of antibiotics",
    ],
    commonSymptoms: [
      "Severe sore throat",
      "Painful swallowing",
      "Fever",
      "Red/swollen tonsils",
      "Swollen lymph nodes",
    ],
  },
  Bronchitis: {
    keywords: [
      "persistent cough",
      "mucus",
      "chest discomfort",
      "fatigue",
      "shortness of breath",
      "wheezing",
    ],
    tempRange: [99, 101],
    description:
      "Bronchitis is inflammation of the bronchial tubes, which carry air to and from your lungs. It often develops from a cold or respiratory infection.",
    precautions: [
      "Get plenty of rest",
      "Drink lots of fluids",
      "Use a humidifier",
      "Avoid lung irritants (smoke, dust)",
      "Take cough medicine if recommended",
      "Consider seeing a doctor if symptoms persist beyond 3 weeks",
    ],
    commonSymptoms: [
      "Persistent cough",
      "Mucus production",
      "Fatigue",
      "Shortness of breath",
      "Chest discomfort",
    ],
  },
  Migraine: {
    keywords: [
      "severe headache",
      "nausea",
      "sensitivity to light",
      "visual disturbances",
      "throbbing pain",
      "migraine",
    ],
    description:
      "Migraines are severe headaches characterized by intense throbbing pain, usually on one side of the head, often accompanied by nausea and sensitivity to stimuli.",
    precautions: [
      "Rest in a quiet, dark room",
      "Apply cold compress to forehead",
      "Stay hydrated",
      "Take prescribed migraine medication early",
      "Avoid triggers (certain foods, stress, lack of sleep)",
      "Practice relaxation techniques",
      "Maintain regular sleep schedule",
    ],
    commonSymptoms: [
      "Severe throbbing headache",
      "Nausea",
      "Sensitivity to light/sound",
      "Visual disturbances",
      "Vomiting",
    ],
  },
  Gastroenteritis: {
    keywords: [
      "diarrhea",
      "vomiting",
      "nausea",
      "stomach pain",
      "cramps",
      "stomach bug",
      "food poisoning",
    ],
    tempRange: [99, 101],
    description:
      "Gastroenteritis (stomach flu) is inflammation of the digestive tract, typically caused by a viral or bacterial infection.",
    precautions: [
      "Stay hydrated with clear fluids",
      "Rest",
      "Eat bland foods (BRAT diet: bananas, rice, applesauce, toast)",
      "Avoid dairy, caffeine, and fatty foods",
      "Wash hands frequently",
      "Avoid preparing food for others while sick",
      "Seek medical attention if severe dehydration occurs",
    ],
    commonSymptoms: [
      "Diarrhea",
      "Nausea",
      "Vomiting",
      "Stomach cramps",
      "Low-grade fever",
      "Loss of appetite",
    ],
  },
  "Urinary Tract Infection": {
    keywords: [
      "burning urination",
      "frequent urination",
      "cloudy urine",
      "pelvic pain",
      "uti",
      "bladder pain",
    ],
    tempRange: [99, 101],
    description:
      "A urinary tract infection (UTI) is an infection in any part of your urinary system. Most infections involve the bladder and urethra.",
    precautions: [
      "Drink plenty of water",
      "Take prescribed antibiotics completely",
      "Urinate frequently",
      "Avoid irritating feminine products",
      "Wipe front to back",
      "Empty bladder after intercourse",
      "Avoid holding urine for long periods",
    ],
    commonSymptoms: [
      "Burning during urination",
      "Frequent urge to urinate",
      "Cloudy urine",
      "Pelvic pain",
      "Strong-smelling urine",
    ],
  },
  Sinusitis: {
    keywords: [
      "facial pain",
      "nasal congestion",
      "thick nasal discharge",
      "pressure around eyes",
      "sinus",
      "headache",
    ],
    tempRange: [99, 101],
    description:
      "Sinusitis is inflammation of the sinuses, often following a cold or allergies. It causes facial pain and pressure.",
    precautions: [
      "Use saline nasal spray",
      "Apply warm compresses to face",
      "Breathe in steam",
      "Stay hydrated",
      "Use a humidifier",
      "Sleep with head elevated",
      "Avoid allergens and irritants",
    ],
    commonSymptoms: [
      "Facial pain/pressure",
      "Nasal congestion",
      "Thick nasal discharge",
      "Reduced sense of smell",
      "Headache",
    ],
  },
};

// New AI-powered prediction function using Gemini
export async function predictDisease(
  symptoms: string[],
  temperature?: number,
  durationDays?: number,
  additionalNotes?: string
): Promise<DiseaseInfo[]> {
  try {
    // Use Gemini AI for analysis
    const geminiResponse = await analyzeSymptomsWithGemini(
      symptoms,
      temperature,
      durationDays,
      additionalNotes
    );

    return geminiResponse.predictions;
  } catch (error) {
    console.error("Error with Gemini AI prediction:", error);

    // Fallback to keyword matching if Gemini fails
    return predictDiseaseFallback(symptoms, temperature, durationDays);
  }
}

// Fallback function using the old keyword matching system
function predictDiseaseFallback(
  symptoms: string[],
  temperature?: number,
  durationDays?: number
): DiseaseInfo[] {
  const predictions: DiseaseInfo[] = [];
  const symptomsLower = symptoms.map((s) => s.toLowerCase());

  // Analyze each disease
  for (const [diseaseName, diseaseData] of Object.entries(diseaseDatabase)) {
    let matchScore = 0;
    let maxScore = diseaseData.keywords.length;

    // Check symptom matches
    for (const keyword of diseaseData.keywords) {
      const keywordLower = keyword.toLowerCase();
      // Check if any symptom contains the keyword or vice versa
      const hasMatch = symptomsLower.some(
        (symptom) =>
          symptom.includes(keywordLower) || keywordLower.includes(symptom)
      );
      if (hasMatch) {
        matchScore += 1;
      }
    }

    // Temperature range check (bonus points)
    if (temperature && diseaseData.tempRange) {
      const [minTemp, maxTemp] = diseaseData.tempRange;
      if (temperature >= minTemp && temperature <= maxTemp) {
        matchScore += 2;
        maxScore += 2;
      }
    }

    // Calculate confidence percentage
    const confidence =
      maxScore > 0 ? Math.round((matchScore / maxScore) * 100) : 0;

    // Only include diseases with at least 20% confidence
    if (confidence >= 20) {
      predictions.push({
        name: diseaseName,
        confidence,
        description: diseaseData.description,
        precautions: diseaseData.precautions,
        commonSymptoms: diseaseData.commonSymptoms,
      });
    }
  }

  // Sort by confidence (highest first)
  predictions.sort((a, b) => b.confidence - a.confidence);

  // Return top 3 predictions
  return predictions.slice(0, 3);
}

export function getDiseaseByName(name: string): DiseaseInfo | null {
  const diseaseData = diseaseDatabase[name];
  if (!diseaseData) return null;

  return {
    name,
    confidence: 100,
    description: diseaseData.description,
    precautions: diseaseData.precautions,
    commonSymptoms: diseaseData.commonSymptoms,
  };
}
