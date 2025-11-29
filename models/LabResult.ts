import mongoose, { Schema, model, models } from "mongoose";

export interface ILabTest {
  testName: string;
  value: string;
  unit?: string;
  referenceRange?: string;
  status?: "normal" | "abnormal" | "critical";
}

export interface ILabResult {
  _id?: string;
  userId: string;
  doctorId?: string;
  doctorName?: string;
  appointmentId?: string;
  labName: string;
  testDate: Date;
  tests: ILabTest[];
  notes?: string;
  fileUrl?: string;
  fileName?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const LabTestSchema = new Schema<ILabTest>({
  testName: {
    type: String,
    required: true,
  },
  value: {
    type: String,
    required: true,
  },
  unit: {
    type: String,
  },
  referenceRange: {
    type: String,
  },
  status: {
    type: String,
    enum: ["normal", "abnormal", "critical"],
  },
});

const LabResultSchema = new Schema<ILabResult>(
  {
    userId: {
      type: String,
      required: true,
      ref: "User",
    },
    doctorId: {
      type: String,
      ref: "Doctor",
    },
    doctorName: {
      type: String,
    },
    appointmentId: {
      type: String,
      ref: "Appointment",
    },
    labName: {
      type: String,
      required: true,
    },
    testDate: {
      type: Date,
      required: true,
      default: Date.now,
    },
    tests: {
      type: [LabTestSchema],
      required: true,
    },
    notes: {
      type: String,
    },
    fileUrl: {
      type: String,
    },
    fileName: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

LabResultSchema.index({ userId: 1, testDate: -1 });

const LabResult =
  models.LabResult || model<ILabResult>("LabResult", LabResultSchema);

export default LabResult;
