"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import Navbar from "@/components/Navbar";
import {
  Plus,
  X,
  Thermometer,
  Calendar,
  FileText,
  Sparkles,
  AlertCircle,
  History,
  Eye,
  Clock,
  Brain,
  Mic,
  MicOff,
  Volume2,
} from "lucide-react";

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}

interface PreviousAnalysis {
  _id: string;
  symptoms: string[];
  temperature?: number;
  durationDays: number;
  additionalNotes?: string;
  predictedDisease?: string;
  createdAt: string;
}

function DashboardContent() {
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [symptomInput, setSymptomInput] = useState("");
  const [temperature, setTemperature] = useState("");
  const [durationDays, setDurationDays] = useState("");
  const [additionalNotes, setAdditionalNotes] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [previousAnalyses, setPreviousAnalyses] = useState<PreviousAnalysis[]>(
    []
  );
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);
  const { token } = useAuth();
  const router = useRouter();

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognitionInstance = new SpeechRecognition();
        recognitionInstance.continuous = false;
        recognitionInstance.interimResults = false;
        recognitionInstance.lang = "en-US";

        recognitionInstance.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setAdditionalNotes((prev) => prev + (prev ? " " : "") + transcript);
          setIsTranscribing(false);
        };

        recognitionInstance.onerror = (event: any) => {
          console.error("Speech recognition error:", event.error);
          setIsRecording(false);
          setIsTranscribing(false);
        };

        recognitionInstance.onend = () => {
          setIsRecording(false);
          setIsTranscribing(false);
        };

        setRecognition(recognitionInstance);
      }
    }
  }, []);

  // Fetch previous analyses on component mount
  useEffect(() => {
    const fetchPreviousAnalyses = async () => {
      try {
        const response = await fetch("/api/symptoms", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          setPreviousAnalyses(data.symptoms || []);
        }
      } catch (error) {
        console.error("Error fetching previous analyses:", error);
      } finally {
        setIsLoadingHistory(false);
      }
    };

    if (token) {
      fetchPreviousAnalyses();
    }
  }, [token]);

  const addSymptom = () => {
    if (symptomInput.trim() && !symptoms.includes(symptomInput.trim())) {
      setSymptoms([...symptoms, symptomInput.trim()]);
      setSymptomInput("");
    }
  };

  const removeSymptom = (symptom: string) => {
    setSymptoms(symptoms.filter((s) => s !== symptom));
  };

  const startRecording = () => {
    if (recognition) {
      setIsRecording(true);
      setIsTranscribing(true);
      recognition.start();
    }
  };

  const stopRecording = () => {
    if (recognition) {
      recognition.stop();
    }
  };

  const clearNotes = () => {
    setAdditionalNotes("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (symptoms.length === 0) {
      setError("Please add at least one symptom");
      return;
    }

    if (!durationDays || parseInt(durationDays) < 0) {
      setError("Please enter a valid duration");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/symptoms/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          symptoms,
          temperature: temperature ? parseFloat(temperature) : undefined,
          durationDays: parseInt(durationDays),
          additionalNotes,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Analysis failed");
      }

      // Store results and navigate to results page
      localStorage.setItem("analysisResults", JSON.stringify(data));
      router.push("/results");

      // Refresh previous analyses after successful analysis
      const historyResponse = await fetch("/api/symptoms", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (historyResponse.ok) {
        const historyData = await historyResponse.json();
        setPreviousAnalyses(historyData.symptoms || []);
      }
    } catch (err: any) {
      setError(err.message || "Failed to analyze symptoms. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const viewAnalysisResults = (analysis: PreviousAnalysis) => {
    // Create a mock results object for the previous analysis
    const mockResults = {
      message: "Previous analysis results",
      predictions: [
        {
          name: analysis.predictedDisease || "Unknown Condition",
          confidence: 75, // Default confidence for previous analyses
          description: "This was your previous analysis result.",
          precautions: ["Consult with a healthcare professional"],
          commonSymptoms: analysis.symptoms,
        },
      ],
      recordId: analysis._id,
    };

    localStorage.setItem("analysisResults", JSON.stringify(mockResults));
    router.push("/results");
  };

  // Common symptoms for quick selection
  const commonSymptoms = [
    "Fever",
    "Cough",
    "Headache",
    "Sore Throat",
    "Fatigue",
    "Runny Nose",
    "Body Aches",
    "Nausea",
    "Diarrhea",
    "Loss of Taste",
    "Difficulty Breathing",
    "Chest Pain",
    "Chills",
    "Sneezing",
    "Congestion",
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Welcome Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">
            Health Analysis Dashboard
          </h1>
          <p className="text-lg text-gray-600">
            Enter your symptoms and let our AI analyze your condition
          </p>
        </div>

        {/* Main Form */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <form onSubmit={handleSubmit} className="space-y-8">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2">
                <AlertCircle className="h-5 w-5 flex-shrink-0" />
                <span className="text-sm">{error}</span>
              </div>
            )}

            {/* Symptoms Input Section */}
            <div>
              <label className="block text-lg font-semibold text-gray-800 mb-4">
                What symptoms are you experiencing? *
              </label>

              {/* Input for custom symptoms */}
              <div className="flex gap-2 mb-4">
                <input
                  type="text"
                  value={symptomInput}
                  onChange={(e) => setSymptomInput(e.target.value)}
                  onKeyPress={(e) =>
                    e.key === "Enter" && (e.preventDefault(), addSymptom())
                  }
                  placeholder="Type a symptom and press Enter or click Add"
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                />
                <button
                  type="button"
                  onClick={addSymptom}
                  className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
                >
                  <Plus className="h-5 w-5" />
                  Add
                </button>
              </div>

              {/* Common Symptoms Quick Select */}
              <div className="mb-4">
                <p className="text-sm text-gray-600 mb-2">
                  Quick select common symptoms:
                </p>
                <div className="flex flex-wrap gap-2">
                  {commonSymptoms.map((symptom) => (
                    <button
                      key={symptom}
                      type="button"
                      onClick={() => {
                        if (!symptoms.includes(symptom)) {
                          setSymptoms([...symptoms, symptom]);
                        }
                      }}
                      className={`px-3 py-1 rounded-full text-sm transition-colors ${
                        symptoms.includes(symptom)
                          ? "bg-indigo-100 text-indigo-700 cursor-not-allowed"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                      disabled={symptoms.includes(symptom)}
                    >
                      {symptom}
                    </button>
                  ))}
                </div>
              </div>

              {/* Selected Symptoms Display */}
              {symptoms.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">
                    Selected symptoms:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {symptoms.map((symptom) => (
                      <div
                        key={symptom}
                        className="flex items-center gap-2 px-3 py-2 bg-indigo-100 text-indigo-700 rounded-lg"
                      >
                        <span>{symptom}</span>
                        <button
                          type="button"
                          onClick={() => removeSymptom(symptom)}
                          className="hover:bg-indigo-200 rounded-full p-1 transition-colors"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Temperature Input */}
            <div>
              <label
                htmlFor="temperature"
                className="block text-lg font-semibold text-gray-800 mb-2"
              >
                Body Temperature (°F){" "}
                <span className="text-sm text-gray-500 font-normal">
                  (Optional)
                </span>
              </label>
              <div className="relative">
                <Thermometer className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  id="temperature"
                  type="number"
                  step="0.1"
                  min="95"
                  max="110"
                  value={temperature}
                  onChange={(e) => setTemperature(e.target.value)}
                  placeholder="e.g., 98.6"
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                />
              </div>
            </div>

            {/* Duration Input */}
            <div>
              <label
                htmlFor="duration"
                className="block text-lg font-semibold text-gray-800 mb-2"
              >
                How many days have you had these symptoms? *
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  id="duration"
                  type="number"
                  min="0"
                  value={durationDays}
                  onChange={(e) => setDurationDays(e.target.value)}
                  placeholder="e.g., 3"
                  required
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                />
              </div>
            </div>

            {/* Additional Notes */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="notes"
                  className="block text-lg font-semibold text-gray-800"
                >
                  Additional Notes{" "}
                  <span className="text-sm text-gray-500 font-normal">
                    (Optional)
                  </span>
                </label>
                <div className="flex items-center gap-2">
                  {recognition && (
                    <div className="flex items-center gap-1">
                      {!isRecording ? (
                        <button
                          type="button"
                          onClick={startRecording}
                          className="flex items-center gap-1 px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                          title="Start Voice Recording"
                        >
                          <Mic className="h-4 w-4" />
                          Record
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={stopRecording}
                          className="flex items-center gap-1 px-3 py-1 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm animate-pulse"
                          title="Stop Recording"
                        >
                          <MicOff className="h-4 w-4" />
                          Stop
                        </button>
                      )}
                      {isTranscribing && (
                        <div className="flex items-center gap-1 text-sm text-blue-600">
                          <Volume2 className="h-4 w-4 animate-pulse" />
                          Listening...
                        </div>
                      )}
                    </div>
                  )}
                  {additionalNotes && (
                    <button
                      type="button"
                      onClick={clearNotes}
                      className="px-3 py-1 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors text-sm"
                      title="Clear Notes"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              <div className="relative">
                <FileText className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <textarea
                  id="notes"
                  value={additionalNotes}
                  onChange={(e) => setAdditionalNotes(e.target.value)}
                  placeholder="Any additional information about your condition... (or use the microphone to speak your symptoms)"
                  rows={4}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none"
                />
              </div>

              {recognition && (
                <div className="mt-2 text-sm text-gray-600 flex items-center gap-2">
                  <Mic className="h-4 w-4 text-green-600" />
                  <span>
                    Click "Record" to speak your symptoms, then "Stop" when
                    done. Your speech will be automatically transcribed.
                  </span>
                </div>
              )}

              {!recognition && (
                <div className="mt-2 text-sm text-yellow-600 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4" />
                  <span>
                    Voice recording is not supported in your browser. You can
                    still type your symptoms manually.
                  </span>
                </div>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading || symptoms.length === 0}
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-4 rounded-lg font-semibold text-lg hover:from-indigo-700 hover:to-purple-700 transform hover:scale-105 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-6 w-6" />
                  <span>Analyze Symptoms with AI</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Previous Analyses Section */}
        <div className="mt-12">
          <div className="flex items-center gap-3 mb-6">
            <History className="h-8 w-8 text-indigo-600" />
            <h2 className="text-2xl font-bold text-gray-800">
              Previous Analyses
            </h2>
          </div>

          {isLoadingHistory ? (
            <div className="bg-white rounded-2xl shadow-xl p-8">
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                <span className="ml-3 text-gray-600">
                  Loading your analysis history...
                </span>
              </div>
            </div>
          ) : previousAnalyses.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
              <Brain className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                No Previous Analyses
              </h3>
              <p className="text-gray-500">
                Start your first symptom analysis above to see your health
                history here.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {previousAnalyses.map((analysis) => (
                <div
                  key={analysis._id}
                  className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 hover:shadow-xl transition-shadow"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Brain className="h-5 w-5 text-indigo-600" />
                      <h3 className="font-semibold text-gray-800 truncate">
                        {analysis.predictedDisease || "Analysis"}
                      </h3>
                    </div>
                    <button
                      onClick={() => viewAnalysisResults(analysis)}
                      className="text-indigo-600 hover:text-indigo-700 transition-colors"
                      title="View Results"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Clock className="h-4 w-4" />
                      <span>
                        {new Date(analysis.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-1">
                        Symptoms:
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {analysis.symptoms.slice(0, 3).map((symptom, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded text-xs"
                          >
                            {symptom}
                          </span>
                        ))}
                        {analysis.symptoms.length > 3 && (
                          <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
                            +{analysis.symptoms.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <span>Duration: {analysis.durationDays} days</span>
                      {analysis.temperature && (
                        <span>Temp: {analysis.temperature}°F</span>
                      )}
                    </div>

                    {analysis.additionalNotes && (
                      <div className="pt-2 border-t border-gray-100">
                        <p className="text-xs text-gray-500 truncate">
                          {analysis.additionalNotes}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Disclaimer */}
        <div className="mt-8 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-sm text-yellow-800">
            <strong>Disclaimer:</strong> This AI-powered analysis is for
            informational purposes only and should not replace professional
            medical advice, diagnosis, or treatment. Always consult with a
            qualified healthcare provider for medical concerns.
          </p>
        </div>
      </div>
    </div>
  );
}
