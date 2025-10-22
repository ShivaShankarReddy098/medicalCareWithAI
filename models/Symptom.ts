import mongoose, { Schema, model, models } from "mongoose";

export interface ISymptom {
  _id?: string;
  userId: string;
  symptoms: string[];
  temperature?: number;
  durationDays: number;
  additionalNotes?: string;
  predictedDisease?: string;
  createdAt?: Date;
}

const SymptomSchema = new Schema<ISymptom>(
  {
    userId: {
      type: String,
      required: true,
      ref: "User",
    },
    symptoms: {
      type: [String],
      required: true,
    },
    temperature: {
      type: Number,
      min: 95,
      max: 110,
    },
    durationDays: {
      type: Number,
      required: true,
      min: 0,
    },
    additionalNotes: {
      type: String,
    },
    predictedDisease: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

const Symptom = models.Symptom || model<ISymptom>("Symptom", SymptomSchema);

export default Symptom;
