"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import Navbar from "@/components/Navbar";
import {
  FileText,
  Plus,
  Calendar,
  User,
  Filter,
  Download,
  Loader2,
  File,
} from "lucide-react";
import Link from "next/link";

interface MedicalRecord {
  _id: string;
  recordType: string;
  title: string;
  description?: string;
  date: string;
  doctorName?: string;
  fileUrl?: string;
  fileName?: string;
}

export default function HealthRecordsPage() {
  return (
    <ProtectedRoute>
      <HealthRecordsContent />
    </ProtectedRoute>
  );
}

function HealthRecordsContent() {
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");
  const { token } = useAuth();

  useEffect(() => {
    if (token) {
      fetchRecords();
    }
  }, [token, filter]);

  const fetchRecords = async () => {
    try {
      setIsLoading(true);
      const url =
        filter !== "all"
          ? `/api/medical-records?type=${filter}`
          : "/api/medical-records";
      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setRecords(data.records || []);
      } else {
        // If API returns error, set empty array to show empty state
        setRecords([]);
      }
    } catch (error) {
      console.error("Error fetching records:", error);
      // On error, set empty array to show empty state
      setRecords([]);
    } finally {
      setIsLoading(false);
    }
  };

  const getRecordTypeLabel = (type: string) => {
    const labels: { [key: string]: string } = {
      general: "General",
      lab_result: "Lab Result",
      prescription: "Prescription",
      vaccination: "Vaccination",
      allergy: "Allergy",
      chronic_condition: "Chronic Condition",
    };
    return labels[type] || type;
  };

  const getRecordTypeColor = (type: string) => {
    const colors: { [key: string]: string } = {
      general: "bg-blue-100 text-blue-700",
      lab_result: "bg-purple-100 text-purple-700",
      prescription: "bg-green-100 text-green-700",
      vaccination: "bg-yellow-100 text-yellow-700",
      allergy: "bg-red-100 text-red-700",
      chronic_condition: "bg-orange-100 text-orange-700",
    };
    return colors[type] || "bg-gray-100 text-gray-700";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-800 mb-2">
              Health Records
            </h1>
            <p className="text-gray-600">
              View and manage your medical records
            </p>
          </div>
          <Link
            href="/health-records/add"
            className="mt-4 sm:mt-0 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-semibold hover:from-indigo-700 hover:to-purple-700 transform hover:scale-105 transition-all shadow-lg flex items-center gap-2"
          >
            <Plus className="h-5 w-5" />
            Add Record
          </Link>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2 mb-6">
          <button
            onClick={() => setFilter("all")}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === "all"
                ? "bg-indigo-600 text-white"
                : "bg-white text-gray-700 hover:bg-gray-100"
            }`}
          >
            All Records
          </button>
          <button
            onClick={() => setFilter("lab_result")}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === "lab_result"
                ? "bg-indigo-600 text-white"
                : "bg-white text-gray-700 hover:bg-gray-100"
            }`}
          >
            Lab Results
          </button>
          <button
            onClick={() => setFilter("prescription")}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === "prescription"
                ? "bg-indigo-600 text-white"
                : "bg-white text-gray-700 hover:bg-gray-100"
            }`}
          >
            Prescriptions
          </button>
          <button
            onClick={() => setFilter("vaccination")}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === "vaccination"
                ? "bg-indigo-600 text-white"
                : "bg-white text-gray-700 hover:bg-gray-100"
            }`}
          >
            Vaccinations
          </button>
          <button
            onClick={() => setFilter("allergy")}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === "allergy"
                ? "bg-indigo-600 text-white"
                : "bg-white text-gray-700 hover:bg-gray-100"
            }`}
          >
            Allergies
          </button>
        </div>

        {/* Records List */}
        {isLoading ? (
          <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
            <Loader2 className="h-12 w-12 text-indigo-600 animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Loading records...</p>
          </div>
        ) : records.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
            <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              No Records Found
            </h3>
            <p className="text-gray-500 mb-6">
              {filter !== "all"
                ? `You don't have any ${filter.replace("_", " ")} records yet.`
                : "You don't have any medical records yet."}
            </p>
            <Link
              href="/health-records/add"
              className="inline-block px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all"
            >
              Add Your First Record
            </Link>
          </div>
        ) : (
          <div className="grid gap-4">
            {records.map((record) => (
              <div
                key={record._id}
                className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 hover:shadow-xl transition-shadow"
              >
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="text-xl font-bold text-gray-800 mb-1">
                          {record.title}
                        </h3>
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getRecordTypeColor(
                            record.recordType
                          )}`}
                        >
                          {getRecordTypeLabel(record.recordType)}
                        </span>
                      </div>
                    </div>

                    {record.description && (
                      <p className="text-gray-600 mb-3">{record.description}</p>
                    )}

                    <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        <span>
                          {new Date(record.date).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })}
                        </span>
                      </div>
                      {record.doctorName && (
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4" />
                          <span>{record.doctorName}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {record.fileUrl && (
                    <div className="flex flex-col gap-2">
                      <a
                        href={record.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 bg-indigo-100 text-indigo-700 rounded-lg hover:bg-indigo-200 transition-colors flex items-center justify-center gap-2"
                      >
                        <Download className="h-4 w-4" />
                        Download
                      </a>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Quick Links */}
        <div className="mt-8 grid md:grid-cols-2 gap-4">
          <Link
            href="/prescriptions"
            className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 hover:shadow-xl transition-shadow"
          >
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              View Prescriptions
            </h3>
            <p className="text-gray-600 text-sm">
              See all your prescriptions and medications
            </p>
          </Link>
          <Link
            href="/health-records/add"
            className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 hover:shadow-xl transition-shadow"
          >
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              Add New Record
            </h3>
            <p className="text-gray-600 text-sm">
              Upload or add a new medical record
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
}
