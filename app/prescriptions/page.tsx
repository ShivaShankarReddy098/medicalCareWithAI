"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import Navbar from "@/components/Navbar";
import {
  Pill,
  Calendar,
  User,
  CheckCircle,
  XCircle,
  Loader2,
  FileText,
} from "lucide-react";

interface Medication {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions?: string;
}

interface Prescription {
  _id: string;
  doctorName: string;
  medications: Medication[];
  diagnosis?: string;
  notes?: string;
  issueDate: string;
  expiryDate?: string;
  status: "active" | "completed" | "cancelled";
  refillsRemaining?: number;
}

export default function PrescriptionsPage() {
  return (
    <ProtectedRoute>
      <PrescriptionsContent />
    </ProtectedRoute>
  );
}

function PrescriptionsContent() {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "active" | "completed">("all");
  const { token } = useAuth();

  useEffect(() => {
    if (token) {
      fetchPrescriptions();
    }
  }, [token, filter]);

  const fetchPrescriptions = async () => {
    try {
      setIsLoading(true);
      const url =
        filter !== "all"
          ? `/api/prescriptions?status=${filter}`
          : "/api/prescriptions";
      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setPrescriptions(data.prescriptions || []);
      } else {
        // If API returns error, set empty array to show empty state
        setPrescriptions([]);
      }
    } catch (error) {
      console.error("Error fetching prescriptions:", error);
      // On error, set empty array to show empty state
      setPrescriptions([]);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-700";
      case "completed":
        return "bg-blue-100 text-blue-700";
      case "cancelled":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            My Prescriptions
          </h1>
          <p className="text-gray-600">
            View and manage your prescriptions and medications
          </p>
        </div>

        {/* Filters */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setFilter("all")}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === "all"
                ? "bg-indigo-600 text-white"
                : "bg-white text-gray-700 hover:bg-gray-100"
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilter("active")}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === "active"
                ? "bg-indigo-600 text-white"
                : "bg-white text-gray-700 hover:bg-gray-100"
            }`}
          >
            Active
          </button>
          <button
            onClick={() => setFilter("completed")}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === "completed"
                ? "bg-indigo-600 text-white"
                : "bg-white text-gray-700 hover:bg-gray-100"
            }`}
          >
            Completed
          </button>
        </div>

        {/* Prescriptions List */}
        {isLoading ? (
          <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
            <Loader2 className="h-12 w-12 text-indigo-600 animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Loading prescriptions...</p>
          </div>
        ) : prescriptions.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
            <Pill className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              No Prescriptions Found
            </h3>
            <p className="text-gray-500 mb-6">
              {filter !== "all"
                ? `You don't have any ${filter} prescriptions yet.`
                : "You don't have any prescriptions yet."}
            </p>
            <p className="text-sm text-gray-400">
              Prescriptions will appear here after your doctor creates them.
            </p>
          </div>
        ) : (
          <div className="grid gap-6">
            {prescriptions.map((prescription) => (
              <div
                key={prescription._id}
                className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 hover:shadow-xl transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-gray-800 mb-1">
                      Prescribed by {prescription.doctorName}
                    </h3>
                    <div className="flex items-center gap-4 text-sm text-gray-500 mt-2">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        <span>
                          Issued:{" "}
                          {new Date(
                            prescription.issueDate
                          ).toLocaleDateString()}
                        </span>
                      </div>
                      {prescription.expiryDate && (
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4" />
                          <span>
                            Expires:{" "}
                            {new Date(
                              prescription.expiryDate
                            ).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1 ${getStatusColor(
                      prescription.status
                    )}`}
                  >
                    {prescription.status === "active" ? (
                      <CheckCircle className="h-4 w-4" />
                    ) : (
                      <XCircle className="h-4 w-4" />
                    )}
                    {prescription.status.charAt(0).toUpperCase() +
                      prescription.status.slice(1)}
                  </span>
                </div>

                {prescription.diagnosis && (
                  <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                    <p className="text-sm font-semibold text-blue-800 mb-1">
                      Diagnosis:
                    </p>
                    <p className="text-blue-700">{prescription.diagnosis}</p>
                  </div>
                )}

                <div className="mb-4">
                  <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                    <Pill className="h-5 w-5 text-indigo-600" />
                    Medications
                  </h4>
                  <div className="space-y-3">
                    {prescription.medications.map((med, index) => (
                      <div
                        key={index}
                        className="p-4 bg-gray-50 rounded-lg border border-gray-200"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <h5 className="font-semibold text-gray-800">
                            {med.name}
                          </h5>
                          <span className="text-sm text-gray-600">
                            {med.dosage}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
                          <div>
                            <span className="font-medium">Frequency: </span>
                            {med.frequency}
                          </div>
                          <div>
                            <span className="font-medium">Duration: </span>
                            {med.duration}
                          </div>
                        </div>
                        {med.instructions && (
                          <p className="text-sm text-gray-600 mt-2">
                            <span className="font-medium">Instructions: </span>
                            {med.instructions}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {prescription.refillsRemaining !== undefined &&
                  prescription.refillsRemaining > 0 && (
                    <div className="mb-3 p-3 bg-yellow-50 rounded-lg">
                      <p className="text-sm text-yellow-800">
                        <span className="font-semibold">
                          Refills Remaining:{" "}
                        </span>
                        {prescription.refillsRemaining}
                      </p>
                    </div>
                  )}

                {prescription.notes && (
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm font-semibold text-gray-800 mb-1">
                      Notes:
                    </p>
                    <p className="text-gray-700 text-sm">
                      {prescription.notes}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
