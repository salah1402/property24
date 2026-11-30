import mongoose, { Schema, Model } from 'mongoose';
import type { LandCaseDTO } from '@/types/land';

export type LandCaseDocument = Omit<LandCaseDTO, 'id'> & {
  _id: mongoose.Types.ObjectId;
};

const PipelineStageSchema = new Schema(
  {
    key: { type: String, required: true },
    label: { type: String, required: true },
    tamilRef: { type: String, required: true },
    description: { type: String, required: true },
    status: {
      type: String,
      enum: ['completed', 'in_progress', 'pending', 'flagged'],
      required: true,
    },
    updatedAt: { type: String },
  },
  { _id: false }
);

const ChecklistItemSchema = new Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    category: {
      type: String,
      enum: ['Revenue', 'Registration', 'Approval', 'Field & Legal'],
      required: true,
    },
    status: {
      type: String,
      enum: ['verified', 'pending', 'flagged', 'not_applicable'],
      required: true,
    },
    referenceNo: { type: String },
    remarks: { type: String },
  },
  { _id: false }
);

const RiskFlagSchema = new Schema(
  {
    id: { type: String, required: true },
    severity: { type: String, enum: ['high', 'medium', 'low'], required: true },
    title: { type: String, required: true },
    detail: { type: String, required: true },
  },
  { _id: false }
);

const LandCaseSchema = new Schema(
  {
    caseCode: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    sourceType: {
      type: String,
      enum: ['marketplace', 'external_request'],
      required: true,
    },
    buyerName: { type: String },
    buyerPhone: { type: String },
    district: { type: String, required: true },
    taluk: { type: String, required: true },
    village: { type: String, required: true },
    sro: { type: String, required: true },
    surveyNo: { type: String, required: true },
    subdivisionNo: { type: String },
    pattaNo: { type: String },
    chittaRef: { type: String },
    classification: { type: String, required: true },
    areaSqFt: { type: Number, required: true },
    areaCents: { type: Number, required: true },
    guidelineValueInr: { type: Number, required: true },
    askingPriceInr: { type: Number, required: true },
    trustScore: { type: Number, required: true, min: 0, max: 100 },
    currentStage: { type: String, required: true },
    assignedVerifier: { type: String, required: true },
    slaEta: { type: String, required: true },
    verifierSummary: { type: String, required: true },
    stages: { type: [PipelineStageSchema], default: [] },
    checklist: { type: [ChecklistItemSchema], default: [] },
    riskFlags: { type: [RiskFlagSchema], default: [] },
  },
  { timestamps: true }
);

export const LandCaseModel: Model<LandCaseDocument> =
  (mongoose.models.LandCase as Model<LandCaseDocument>) ||
  mongoose.model<LandCaseDocument>('LandCase', LandCaseSchema);
