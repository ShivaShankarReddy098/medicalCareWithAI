"use client";

import Link from "next/link";
import {
  Activity,
  Brain,
  Stethoscope,
  VideoIcon,
  Shield,
  Clock,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Chatbot from "@/components/Chatbot";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Hero Section */}
      <Navbar />
      <div className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <Activity className="h-20 w-20 text-indigo-600 animate-pulse" />
            </div>

            <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              Advanced Healthcare with AI
            </h1>

            <p className="text-xl md:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Experience the future of healthcare with AI-powered disease
              prediction, instant symptom analysis, and seamless doctor
              consultations
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/register"
                className="px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold text-lg hover:from-indigo-700 hover:to-purple-700 transform hover:scale-105 transition-all shadow-lg"
              >
                Get Started Free
              </Link>

              <Link
                href="/login"
                className="px-8 py-4 bg-white text-indigo-600 rounded-xl font-semibold text-lg hover:bg-gray-50 border-2 border-indigo-600 transform hover:scale-105 transition-all shadow-lg"
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-4xl font-bold text-center mb-16 text-gray-800">
          Powerful Features for Your Health
        </h2>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          <FeatureCard
            icon={<Brain className="h-12 w-12 text-indigo-600" />}
            title="AI Disease Prediction"
            description="Advanced machine learning algorithms analyze your symptoms to predict potential diseases with high accuracy"
          />

          <FeatureCard
            icon={<Activity className="h-12 w-12 text-purple-600" />}
            title="Symptom Analysis"
            description="Comprehensive symptom tracking with temperature monitoring and duration-based analysis"
          />

          <FeatureCard
            icon={<Stethoscope className="h-12 w-12 text-pink-600" />}
            title="Expert Doctors"
            description="Connect with specialized doctors based on your diagnosed condition for personalized care"
          />

          <FeatureCard
            icon={<VideoIcon className="h-12 w-12 text-blue-600" />}
            title="Video Consultation"
            description="Secure video and audio calls with healthcare professionals from the comfort of your home"
          />

          <FeatureCard
            icon={<Shield className="h-12 w-12 text-green-600" />}
            title="Privacy & Security"
            description="Your health data is encrypted and protected with industry-standard security measures"
          />

          <FeatureCard
            icon={<Clock className="h-12 w-12 text-orange-600" />}
            title="24/7 Availability"
            description="Access healthcare services anytime, anywhere with our round-the-clock platform"
          />
        </div>
      </div>

      {/* How It Works Section */}
      <div className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-center mb-16 text-gray-800">
            How It Works
          </h2>

          <div className="grid md:grid-cols-4 gap-8">
            <Step
              number="1"
              title="Sign Up"
              description="Create your free account in seconds"
            />
            <Step
              number="2"
              title="Enter Symptoms"
              description="Describe your symptoms with details"
            />
            <Step
              number="3"
              title="Get Analysis"
              description="Receive AI-powered disease predictions"
            />
            <Step
              number="4"
              title="Consult Doctor"
              description="Connect with specialized doctors"
            />
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-3xl p-12 text-center text-white shadow-2xl">
          <h2 className="text-4xl font-bold mb-4">
            Ready to Transform Your Healthcare Experience?
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Join thousands of users who trust our AI-powered healthcare platform
          </p>
          <Link
            href="/register"
            className="inline-block px-8 py-4 bg-white text-indigo-600 rounded-xl font-semibold text-lg hover:bg-gray-100 transform hover:scale-105 transition-all shadow-lg"
          >
            Start Your Journey Today
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-gray-400">
            © 2025 Advanced Healthcare with AI. All rights reserved.
          </p>
          <p className="text-sm text-gray-500 mt-2">
            This platform provides AI-powered suggestions and should not replace
            professional medical advice.
          </p>
        </div>
      </footer>

      {/* Chatbot */}
      <Chatbot />
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow border border-gray-100">
      <div className="mb-4">{icon}</div>
      <h3 className="text-xl font-bold mb-3 text-gray-800">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  );
}

function Step({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <div className="text-center">
      <div className="w-16 h-16 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
        {number}
      </div>
      <h3 className="text-xl font-bold mb-2 text-gray-800">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  );
}
