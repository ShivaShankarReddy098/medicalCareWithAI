"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import Navbar from "@/components/Navbar";
import {
  ArrowLeft,
  Save,
  Calendar,
  FileText,
  User,
  Upload,
  Loader2,
  CheckCircle,
  X,
} from "lucide-react";
import Link from "next/link";

export default function AddRecordPage() {
  return (
    <ProtectedRoute>
      <AddRecordContent />
    </ProtectedRoute>
  );
}

function AddRecordContent() {
  const [recordType, setRecordType] = useState<string>("general");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [doctorName, setDoctorName] = useState("");
  const [doctorId, setDoctorId] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [fileName, setFileName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [doctors, setDoctors] = useState<any[]>([]);
  const { token } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (token) {
      fetchDoctors();
    }
    // Set today's date as default
    const today = new Date().toISOString().split("T")[0];
    setDate(today);
  }, [token]);

  const fetchDoctors = async () => {
    try {
      const response = await fetch("/api/doctors", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setDoctors(data.doctors || []);
      }
    } catch (error) {
      console.error("Error fetching doctors:", error);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // For now, we'll just store the file name
      // In production, you'd upload to cloud storage (AWS S3, Cloudinary, etc.)
      setFileName(file.name);
      setFileUrl(`/uploads/${file.name}`); // Placeholder URL

      // You can add file upload logic here
      // For example, using FormData to upload to an API endpoint
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    if (!title.trim()) {
      setError("Title is required");
      return;
    }

    if (!recordType) {
      setError("Record type is required");
      return;
    }

    setIsSubmitting(true);

    try {
      const selectedDoctor = doctors.find((d) => d._id === doctorId);

      const response = await fetch("/api/medical-records", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          recordType,
          title: title.trim(),
          description: description.trim() || undefined,
          date: date || new Date().toISOString(),
          doctorName: selectedDoctor?.name || doctorName || undefined,
          doctorId: doctorId || undefined,
          fileUrl: fileUrl || undefined,
          fileName: fileName || undefined,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(true);
        setTimeout(() => {
          router.push("/health-records");
        }, 2000);
      } else {
        setError(data.error || "Failed to create record");
      }
    } catch (error: any) {
      setError("Failed to create record. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const recordTypes = [
    { value: "general", label: "General Record", icon: "📄" },
    { value: "lab_result", label: "Lab Result", icon: "🔬" },
    { value: "prescription", label: "Prescription", icon: "💊" },
    { value: "vaccination", label: "Vaccination", icon: "💉" },
    { value: "allergy", label: "Allergy", icon: "⚠️" },
    { value: "chronic_condition", label: "Chronic Condition", icon: "🏥" },
  ];

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <Navbar />
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
            <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-4" />
            <h2 className="text-3xl font-bold text-gray-800 mb-4">
              Record Added Successfully!
            </h2>
            <p className="text-gray-600 mb-6">
              Your medical record has been saved. You will be redirected to your
              health records page.
            </p>
            <Link
              href="/health-records"
              className="inline-block px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all"
            >
              View Records
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <Navbar />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Link
          href="/health-records"
          className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 mb-6"
        >
          <ArrowLeft className="h-5 w-5" />
          Back to Health Records
        </Link>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-6">
            Add Medical Record
          </h1>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 flex items-center justify-between">
              <span>{error}</span>
              <button
                onClick={() => setError("")}
                className="text-red-700 hover:text-red-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Record Type */}
            <div>
              <label className="block text-lg font-semibold text-gray-800 mb-3">
                Record Type *
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {recordTypes.map((type) => (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => setRecordType(type.value)}
                    className={`p-4 rounded-lg border-2 transition-all text-left ${
                      recordType === type.value
                        ? "border-indigo-600 bg-indigo-50"
                        : "border-gray-200 hover:border-gray-300 bg-white"
                    }`}
                  >
                    <div className="text-2xl mb-2">{type.icon}</div>
                    <div className="font-medium text-gray-800 text-sm">
                      {type.label}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Title */}
            <div>
              <label className="block text-lg font-semibold text-gray-800 mb-2">
                <FileText className="inline h-5 w-5 mr-2" />
                Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Annual Checkup, Blood Test Results, etc."
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
              />
            </div>

            {/* Date */}
            <div>
              <label className="block text-lg font-semibold text-gray-800 mb-2">
                <Calendar className="inline h-5 w-5 mr-2" />
                Date *
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                max={new Date().toISOString().split("T")[0]}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
              />
            </div>

            {/* Doctor Selection */}
            <div>
              <label className="block text-lg font-semibold text-gray-800 mb-2">
                <User className="inline h-5 w-5 mr-2" />
                Doctor (Optional)
              </label>
              {doctors.length > 0 ? (
                <select
                  value={doctorId}
                  onChange={(e) => {
                    setDoctorId(e.target.value);
                    const selected = doctors.find(
                      (d) => d._id === e.target.value
                    );
                    if (selected) {
                      setDoctorName(selected.name);
                    }
                  }}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none mb-2"
                >
                  <option value="">Select a doctor...</option>
                  {doctors.map((doctor) => (
                    <option key={doctor._id} value={doctor._id}>
                      {doctor.name} - {doctor.specialization}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={doctorName}
                  onChange={(e) => setDoctorName(e.target.value)}
                  placeholder="Enter doctor's name"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                />
              )}
            </div>

            {/* Description */}
            <div>
              <label className="block text-lg font-semibold text-gray-800 mb-2">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add any additional details about this record..."
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none"
              />
            </div>

            {/* File Upload */}
            <div>
              <label className="block text-lg font-semibold text-gray-800 mb-2">
                <Upload className="inline h-5 w-5 mr-2" />
                Attach File (Optional)
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-indigo-400 transition-colors">
                <input
                  type="file"
                  id="file-upload"
                  onChange={handleFileChange}
                  className="hidden"
                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                />
                <label
                  htmlFor="file-upload"
                  className="cursor-pointer flex flex-col items-center"
                >
                  <Upload className="h-12 w-12 text-gray-400 mb-2" />
                  <span className="text-gray-600 font-medium">
                    Click to upload or drag and drop
                  </span>
                  <span className="text-sm text-gray-500 mt-1">
                    PDF, DOC, DOCX, JPG, PNG (Max 10MB)
                  </span>
                </label>
                {fileName && (
                  <div className="mt-4 p-3 bg-indigo-50 rounded-lg flex items-center justify-between">
                    <span className="text-sm text-indigo-700">{fileName}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setFileName("");
                        setFileUrl("");
                      }}
                      className="text-indigo-700 hover:text-indigo-900"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Note: File upload functionality requires backend file storage
                setup (e.g., AWS S3, Cloudinary). Currently, only file name is
                stored.
              </p>
            </div>

            {/* Submit Button */}
            <div className="flex gap-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-4 rounded-lg font-semibold text-lg hover:from-indigo-700 hover:to-purple-700 transform hover:scale-105 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-6 w-6 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="h-6 w-6" />
                    <span>Save Record</span>
                  </>
                )}
              </button>
              <Link
                href="/health-records"
                className="px-6 py-4 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-all flex items-center justify-center"
              >
                Cancel
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
