"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import Navbar from "@/components/Navbar";
import {
  Stethoscope,
  Star,
  Phone,
  Video,
  Mail,
  Calendar,
  Filter,
  Search,
} from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface Doctor {
  _id: string;
  name: string;
  specialization: string;
  experience: number;
  rating: number;
  email: string;
  phone: string;
  availability: string[];
  imageUrl?: string;
  description: string;
}

export default function DoctorsPage() {
  return (
    <ProtectedRoute>
      <DoctorsContent />
    </ProtectedRoute>
  );
}

function DoctorsContent() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [filteredDoctors, setFilteredDoctors] = useState<Doctor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSpecialization, setSelectedSpecialization] = useState("all");
  const { token } = useAuth();
  const router = useRouter();

  useEffect(() => {
    fetchDoctors();
  }, []);

  useEffect(() => {
    filterDoctors();
  }, [searchTerm, selectedSpecialization, doctors]);

  const fetchDoctors = async () => {
    try {
      const response = await fetch("/api/doctors", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch doctors");
      }

      setDoctors(data.doctors);
      setFilteredDoctors(data.doctors);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const filterDoctors = () => {
    let filtered = doctors;

    // Filter by specialization
    if (selectedSpecialization !== "all") {
      filtered = filtered.filter((doctor) =>
        doctor.specialization
          .toLowerCase()
          .includes(selectedSpecialization.toLowerCase())
      );
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        (doctor) =>
          doctor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          doctor.specialization.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredDoctors(filtered);
  };

  const specializations = [
    "all",
    "General Physician",
    "Infectious Disease",
    "ENT Specialist",
    "Pulmonologist",
    "Neurologist",
    "Gastroenterologist",
    "Allergist",
    "Urologist",
  ];

  const handleVideoCall = (doctor: Doctor) => {
    router.push(
      `/video-call?doctorId=${doctor._id}&doctorName=${encodeURIComponent(
        doctor.name
      )}`
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <Navbar />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-indigo-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading doctors...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-4">
            <Stethoscope className="h-16 w-16 text-indigo-600" />
          </div>
          <h1 className="text-4xl font-bold text-gray-800 mb-4">
            Find Your Doctor
          </h1>
          <p className="text-lg text-gray-600">
            Connect with specialized healthcare professionals
          </p>
        </div>

        {/* Search and Filter Section */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <div className="grid md:grid-cols-2 gap-4">
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search doctors by name or specialization..."
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
              />
            </div>

            {/* Specialization Filter */}
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <select
                value={selectedSpecialization}
                onChange={(e) => setSelectedSpecialization(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none appearance-none bg-white"
              >
                {specializations.map((spec) => (
                  <option key={spec} value={spec}>
                    {spec === "all" ? "All Specializations" : spec}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 text-sm text-gray-600">
            Showing {filteredDoctors.length} of {doctors.length} doctors
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Doctors Grid */}
        {filteredDoctors.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600 text-lg">
              No doctors found matching your criteria.
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDoctors.map((doctor) => (
              <DoctorCard
                key={doctor._id}
                doctor={doctor}
                onVideoCall={handleVideoCall}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function DoctorCard({
  doctor,
  onVideoCall,
}: {
  doctor: Doctor;
  onVideoCall: (doctor: Doctor) => void;
}) {
  return (
    <div className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow p-6 border border-gray-100">
      {/* Doctor Info */}
      <div className="text-center mb-6">
        <div className="w-24 h-24 bg-gradient-to-br from-indigo-400 to-purple-500 rounded-full mx-auto mb-4 flex items-center justify-center text-white text-3xl font-bold">
          {doctor.name
            .split(" ")
            .map((n) => n[0])
            .join("")}
        </div>

        <h3 className="text-xl font-bold text-gray-800 mb-1">{doctor.name}</h3>
        <p className="text-indigo-600 font-medium mb-2">
          {doctor.specialization}
        </p>

        <div className="flex items-center justify-center gap-1 mb-2">
          <Star className="h-5 w-5 text-yellow-400 fill-current" />
          <span className="font-semibold text-gray-700">{doctor.rating}</span>
          <span className="text-gray-500 text-sm">/ 5.0</span>
        </div>

        <p className="text-gray-600 text-sm">
          {doctor.experience} years experience
        </p>
      </div>

      {/* Description */}
      <p className="text-gray-600 text-sm mb-4 line-clamp-3">
        {doctor.description}
      </p>

      {/* Availability */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <Calendar className="h-4 w-4 text-gray-500" />
          <span className="text-sm font-medium text-gray-700">Available:</span>
        </div>
        <div className="flex flex-wrap gap-1">
          {doctor.availability.map((day) => (
            <span
              key={day}
              className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium"
            >
              {day}
            </span>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-2">
        <Link
          href={`/appointments/book?doctorId=${doctor._id}`}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all font-medium"
        >
          <Calendar className="h-5 w-5" />
          Book Appointment
        </Link>
        <button
          onClick={() => onVideoCall(doctor)}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all font-medium"
        >
          <Video className="h-5 w-5" />
          Start Video Call
        </button>

        <div className="grid grid-cols-2 gap-2">
          <a
            href={`tel:${doctor.phone}`}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors text-sm font-medium"
          >
            <Phone className="h-4 w-4" />
            Call
          </a>

          <a
            href={`mailto:${doctor.email}`}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors text-sm font-medium"
          >
            <Mail className="h-4 w-4" />
            Email
          </a>
        </div>
      </div>
    </div>
  );
}
