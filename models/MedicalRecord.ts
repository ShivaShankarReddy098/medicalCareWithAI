import mongoose, { Schema, model, models } from "mongoose";

export interface IMedicalRecord {
  _id?: string;
  userId: string;
  recordType:
    | "general"
    | "lab_result"
    | "prescription"
    | "vaccination"
    | "allergy"
    | "chronic_condition";
  title: string;
  description?: string;
  date: Date;
  doctorName?: string;
  doctorId?: string;
  fileUrl?: string;
  fileName?: string;
  metadata?: {
    [key: string]: any;
  };
  createdAt?: Date;
  updatedAt?: Date;
}

const MedicalRecordSchema = new Schema<IMedicalRecord>(
  {
    userId: {
      type: String,
      required: true,
      ref: "User",
    },
    recordType: {
      type: String,
      enum: [
        "general",
        "lab_result",
        "prescription",
        "vaccination",
        "allergy",
        "chronic_condition",
      ],
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
    },
    date: {
      type: Date,
      required: true,
      default: Date.now,
    },
    doctorName: {
      type: String,
    },
    doctorId: {
      type: String,
      ref: "Doctor",
    },
    fileUrl: {
      type: String,
    },
    fileName: {
      type: String,
    },
    metadata: {
      type: Schema.Types.Mixed,
    },
  },
  {
    timestamps: true,
  }
);

MedicalRecordSchema.index({ userId: 1, date: -1 });
MedicalRecordSchema.index({ userId: 1, recordType: 1 });

const MedicalRecord =
  models.MedicalRecord ||
  model<IMedicalRecord>("MedicalRecord", MedicalRecordSchema);

export default MedicalRecord;
