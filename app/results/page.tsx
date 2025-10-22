"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";
import Navbar from "@/components/Navbar";
import {
  Brain,
  Shield,
  Stethoscope,
  CheckCircle,
  ArrowRight,
  AlertTriangle,
} from "lucide-react";
import Link from "next/link";

interface Prediction {
  name: string;
  confidence: number;
  description: string;
  precautions: string[];
  commonSymptoms: string[];
}

interface AnalysisResults {
  message: string;
  predictions: Prediction[];
  recordId: string;
}

export default function ResultsPage() {
  return (
    <ProtectedRoute>
      <ResultsContent />
    </ProtectedRoute>
  );
}

function ResultsContent() {
  const [results, setResults] = useState<AnalysisResults | null>(null);
  const router = useRouter();

  useEffect(() => {
    const storedResults = localStorage.getItem("analysisResults");
    if (storedResults) {
      setResults(JSON.parse(storedResults));
    } else {
      router.push("/dashboard");
    }
  }, [router]);

  if (!results) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-indigo-600"></div>
      </div>
    );
  }

  const topPrediction = results.predictions[0];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-4">
            <Brain className="h-16 w-16 text-indigo-600 animate-pulse" />
          </div>
          <h1 className="text-4xl font-bold text-gray-800 mb-4">
            Analysis Results
          </h1>
          <p className="text-lg text-gray-600">
            Based on your symptoms, here's what our AI has detected
          </p>
        </div>

        {results.predictions.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
            <AlertTriangle className="h-16 w-16 text-yellow-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              No Clear Match Found
            </h2>
            <p className="text-gray-600 mb-6">
              We couldn't find a clear match for your symptoms. We recommend
              consulting with a healthcare professional.
            </p>
            <Link
              href="/doctors"
              className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              <Stethoscope className="h-5 w-5" />
              Consult a Doctor
            </Link>
          </div>
        ) : (
          <>
            {/* Top Prediction Card */}
            <div className="bg-white rounded-2xl shadow-xl p-8 mb-8 border-2 border-indigo-200">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-3xl font-bold text-gray-800 mb-2">
                    {topPrediction.name}
                  </h2>
                  <p className="text-gray-600">
                    Most likely condition based on your symptoms
                  </p>
                </div>
                <div className="text-center">
                  <div className="text-4xl font-bold text-indigo-600 mb-1">
                    {topPrediction.confidence}%
                  </div>
                  <div className="text-sm text-gray-500">Confidence</div>
                </div>
              </div>

              {/* Confidence Bar */}
              <div className="w-full bg-gray-200 rounded-full h-3 mb-6">
                <div
                  className="bg-gradient-to-r from-indigo-600 to-purple-600 h-3 rounded-full transition-all duration-1000"
                  style={{ width: `${topPrediction.confidence}%` }}
                ></div>
              </div>

              {/* Description */}
              <div className="mb-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <Brain className="h-6 w-6 text-indigo-600" />
                  Description
                </h3>
                <p className="text-gray-700 leading-relaxed bg-gray-50 p-4 rounded-lg">
                  {topPrediction.description}
                </p>
              </div>

              {/* Common Symptoms */}
              <div className="mb-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-3">
                  Common Symptoms
                </h3>
                <div className="flex flex-wrap gap-2">
                  {topPrediction.commonSymptoms.map((symptom, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
                    >
                      {symptom}
                    </span>
                  ))}
                </div>
              </div>

              {/* Precautions */}
              <div>
                <h3 className="text-xl font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <Shield className="h-6 w-6 text-green-600" />
                  Recommended Precautions
                </h3>
                <ul className="space-y-3">
                  {topPrediction.precautions.map((precaution, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <CheckCircle className="h-6 w-6 text-green-500 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">{precaution}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Alternative Predictions */}
            {results.predictions.length > 1 && (
              <div className="mb-8">
                <h3 className="text-2xl font-bold text-gray-800 mb-4">
                  Alternative Possibilities
                </h3>
                <div className="grid md:grid-cols-2 gap-6">
                  {results.predictions.slice(1).map((prediction, index) => (
                    <div
                      key={index}
                      className="bg-white rounded-xl shadow-lg p-6 border border-gray-200"
                    >
                      <div className="flex justify-between items-start mb-4">
                        <h4 className="text-xl font-bold text-gray-800">
                          {prediction.name}
                        </h4>
                        <span className="text-lg font-semibold text-indigo-600">
                          {prediction.confidence}%
                        </span>
                      </div>
                      <p className="text-gray-600 text-sm mb-4">
                        {prediction.description}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {prediction.commonSymptoms
                          .slice(0, 4)
                          .map((symptom, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs"
                            >
                              {symptom}
                            </span>
                          ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/doctors"
                className="flex items-center justify-center gap-2 px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold text-lg hover:from-indigo-700 hover:to-purple-700 transform hover:scale-105 transition-all shadow-lg"
              >
                <Stethoscope className="h-6 w-6" />
                Consult a Doctor
                <ArrowRight className="h-5 w-5" />
              </Link>

              <Link
                href="/dashboard"
                className="flex items-center justify-center gap-2 px-8 py-4 bg-white text-indigo-600 rounded-xl font-semibold text-lg hover:bg-gray-50 border-2 border-indigo-600 transform hover:scale-105 transition-all shadow-lg"
              >
                New Analysis
              </Link>
            </div>

            {/* Disclaimer */}
            <div className="mt-8 bg-red-50 border border-red-200 rounded-lg p-6">
              <h4 className="font-bold text-red-800 mb-2 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Important Medical Disclaimer
              </h4>
              <p className="text-sm text-red-700">
                This AI-generated analysis is for informational purposes only
                and should NOT be used as a substitute for professional medical
                advice, diagnosis, or treatment. Always seek the advice of your
                physician or other qualified health provider with any questions
                you may have regarding a medical condition. If you are
                experiencing a medical emergency, please call emergency services
                immediately.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
