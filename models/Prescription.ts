import mongoose, { Schema, model, models } from "mongoose";

export interface IMedication {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions?: string;
}

export interface IPrescription {
  _id?: string;
  userId: string;
  doctorId: string;
  doctorName: string;
  appointmentId?: string;
  medications: IMedication[];
  diagnosis?: string;
  notes?: string;
  issueDate: Date;
  expiryDate?: Date;
  status: "active" | "completed" | "cancelled";
  refillsRemaining?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

const MedicationSchema = new Schema<IMedication>({
  name: {
    type: String,
    required: true,
  },
  dosage: {
    type: String,
    required: true,
  },
  frequency: {
    type: String,
    required: true,
  },
  duration: {
    type: String,
    required: true,
  },
  instructions: {
    type: String,
  },
});

const PrescriptionSchema = new Schema<IPrescription>(
  {
    userId: {
      type: String,
      required: true,
      ref: "User",
    },
    doctorId: {
      type: String,
      required: true,
      ref: "Doctor",
    },
    doctorName: {
      type: String,
      required: true,
    },
    appointmentId: {
      type: String,
      ref: "Appointment",
    },
    medications: {
      type: [MedicationSchema],
      required: true,
    },
    diagnosis: {
      type: String,
    },
    notes: {
      type: String,
    },
    issueDate: {
      type: Date,
      required: true,
      default: Date.now,
    },
    expiryDate: {
      type: Date,
    },
    status: {
      type: String,
      enum: ["active", "completed", "cancelled"],
      default: "active",
    },
    refillsRemaining: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

PrescriptionSchema.index({ userId: 1, issueDate: -1 });
PrescriptionSchema.index({ userId: 1, status: 1 });

const Prescription =
  models.Prescription ||
  model<IPrescription>("Prescription", PrescriptionSchema);

export default Prescription;
