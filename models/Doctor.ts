import mongoose, { Schema, model, models } from "mongoose";

export interface IDoctor {
  _id?: string;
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

const DoctorSchema = new Schema<IDoctor>(
  {
    name: {
      type: String,
      required: true,
    },
    specialization: {
      type: String,
      required: true,
    },
    experience: {
      type: Number,
      required: true,
    },
    rating: {
      type: Number,
      default: 4.5,
      min: 0,
      max: 5,
    },
    email: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      required: true,
    },
    availability: {
      type: [String],
      default: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    },
    imageUrl: {
      type: String,
      default: "/doctor-placeholder.jpg",
    },
    description: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const Doctor = models.Doctor || model<IDoctor>("Doctor", DoctorSchema);

export default Doctor;
