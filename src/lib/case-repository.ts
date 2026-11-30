import { connectToMongo } from '@/lib/mongodb';
import { LandCaseModel } from '@/models/LandCase';
import { buildStagesFromCurrent, getSeedCases } from '@/lib/seed';
import {
  TN_DEFAULT_CHECKLIST,
  type DocumentChecklistItem,
  type LandCaseDTO,
  type RiskFlag,
  type TNClassification,
  type VerificationStageKey,
} from '@/types/land';

declare global {
  var memoryLandCases: LandCaseDTO[] | undefined;
}

function getMemoryStore(): LandCaseDTO[] {
  if (!global.memoryLandCases) {
    const now = new Date().toISOString();
    global.memoryLandCases = getSeedCases().map((item, idx) => ({
      ...item,
      id: `mem-${idx + 1}`,
      createdAt: now,
      updatedAt: now,
    }));
  }
  return global.memoryLandCases;
}

function toDTO(doc: Record<string, unknown>): LandCaseDTO {
  return {
    id: String(doc._id),
    caseCode: String(doc.caseCode),
    title: String(doc.title),
    sourceType: doc.sourceType as LandCaseDTO['sourceType'],
    buyerName: doc.buyerName ? String(doc.buyerName) : undefined,
    buyerPhone: doc.buyerPhone ? String(doc.buyerPhone) : undefined,
    district: String(doc.district),
    taluk: String(doc.taluk),
    village: String(doc.village),
    sro: String(doc.sro),
    surveyNo: String(doc.surveyNo),
    subdivisionNo: doc.subdivisionNo ? String(doc.subdivisionNo) : undefined,
    pattaNo: doc.pattaNo ? String(doc.pattaNo) : undefined,
    chittaRef: doc.chittaRef ? String(doc.chittaRef) : undefined,
    classification: doc.classification as TNClassification,
    areaSqFt: Number(doc.areaSqFt),
    areaCents: Number(doc.areaCents),
    guidelineValueInr: Number(doc.guidelineValueInr),
    askingPriceInr: Number(doc.askingPriceInr),
    trustScore: Number(doc.trustScore),
    currentStage: doc.currentStage as VerificationStageKey,
    assignedVerifier: String(doc.assignedVerifier),
    slaEta: String(doc.slaEta),
    verifierSummary: String(doc.verifierSummary),
    stages: (doc.stages as LandCaseDTO['stages']) ?? [],
    checklist: (doc.checklist as LandCaseDTO['checklist']) ?? [],
    riskFlags: (doc.riskFlags as LandCaseDTO['riskFlags']) ?? [],
    createdAt: doc.createdAt ? new Date(String(doc.createdAt)).toISOString() : new Date().toISOString(),
    updatedAt: doc.updatedAt ? new Date(String(doc.updatedAt)).toISOString() : new Date().toISOString(),
  };
}

export async function listLandCases(): Promise<{ cases: LandCaseDTO[]; storage: 'mongodb' | 'memory' }> {
  const conn = await connectToMongo();
  if (!conn) {
    return { cases: [...getMemoryStore()].reverse(), storage: 'memory' };
  }

  const count = await LandCaseModel.countDocuments();
  const hasLegacySeed =
    count > 0 && (await LandCaseModel.exists({ caseCode: 'NT-TN-1042' }));
  if (count === 0 || hasLegacySeed) {
    if (hasLegacySeed) {
      await LandCaseModel.deleteMany({ caseCode: { $regex: '^NT-TN-' } });
    }
    await LandCaseModel.insertMany(getSeedCases());
  }

  const docs = await LandCaseModel.find().sort({ createdAt: -1 }).lean();
  return {
    cases: docs.map((d) => toDTO(d as unknown as Record<string, unknown>)),
    storage: 'mongodb',
  };
}

export async function getLandCaseById(id: string): Promise<LandCaseDTO | null> {
  const conn = await connectToMongo();
  if (!conn) {
    return getMemoryStore().find((c) => c.id === id || c.caseCode === id) ?? null;
  }

  const doc = await LandCaseModel.findById(id).lean().catch(() => null);
  if (!doc) return null;
  return toDTO(doc as unknown as Record<string, unknown>);
}

export interface CreateLandCaseInput {
  title: string;
  buyerName: string;
  buyerPhone?: string;
  district: string;
  taluk: string;
  village: string;
  sro?: string;
  surveyNo: string;
  subdivisionNo?: string;
  pattaNo?: string;
  classification: TNClassification;
  areaSqFt: number;
  guidelineValueInr?: number;
  askingPriceInr: number;
}

export async function createLandCase(input: CreateLandCaseInput): Promise<LandCaseDTO> {
  const now = new Date().toISOString();
  const caseCode = `NT-TN-${Math.floor(1050 + Math.random() * 8900)}`;
  const areaCents = Number((input.areaSqFt / 435.6).toFixed(2));
  const newCasePayload: Omit<LandCaseDTO, 'id' | 'createdAt' | 'updatedAt'> = {
    caseCode,
    title: input.title,
    sourceType: 'external_request',
    buyerName: input.buyerName,
    buyerPhone: input.buyerPhone,
    district: input.district,
    taluk: input.taluk,
    village: input.village,
    sro: input.sro?.trim() || `${input.taluk} SRO`,
    surveyNo: input.surveyNo,
    subdivisionNo: input.subdivisionNo,
    pattaNo: input.pattaNo || 'Pending Retrieval',
    classification: input.classification,
    areaSqFt: input.areaSqFt,
    areaCents,
    guidelineValueInr: input.guidelineValueInr || Math.round(input.askingPriceInr * 0.8),
    askingPriceInr: input.askingPriceInr,
    trustScore: 35,
    currentStage: 'INTAKE',
    assignedVerifier: 'Unassigned — Ops Queue',
    slaEta: '48 hrs for Patta & EC Pull',
    verifierSummary:
      'External verification request received. Ops team queued to pull Tamil Nilam Patta/Chitta and 30-year TNREGINET EC.',
    stages: buildStagesFromCurrent('INTAKE'),
    checklist: TN_DEFAULT_CHECKLIST.map((item) => ({
      ...item,
      status: 'pending',
      remarks: 'Awaiting ops verification',
    })),
    riskFlags: [],
  };

  const conn = await connectToMongo();
  if (!conn) {
    const created: LandCaseDTO = {
      ...newCasePayload,
      id: `mem-${Date.now()}`,
      createdAt: now,
      updatedAt: now,
    };
    getMemoryStore().push(created);
    return created;
  }

  const doc = await LandCaseModel.create(newCasePayload);
  return toDTO(doc.toObject() as unknown as Record<string, unknown>);
}

export interface UpdateLandCaseInput {
  currentStage?: VerificationStageKey;
  trustScore?: number;
  assignedVerifier?: string;
  slaEta?: string;
  verifierSummary?: string;
  checklist?: DocumentChecklistItem[];
  riskFlags?: RiskFlag[];
}

export async function updateLandCase(
  id: string,
  updates: UpdateLandCaseInput
): Promise<LandCaseDTO | null> {
  const hasHighFlag = (updates.riskFlags ?? []).some((f) => f.severity === 'high');

  const conn = await connectToMongo();
  if (!conn) {
    const store = getMemoryStore();
    const idx = store.findIndex((c) => c.id === id);
    if (idx === -1) return null;
    const existing = store[idx];
    const nextStage = updates.currentStage ?? existing.currentStage;
    const updated: LandCaseDTO = {
      ...existing,
      ...updates,
      currentStage: nextStage,
      stages: updates.currentStage
        ? buildStagesFromCurrent(nextStage, hasHighFlag)
        : existing.stages,
      updatedAt: new Date().toISOString(),
    };
    store[idx] = updated;
    return updated;
  }

  const existing = await LandCaseModel.findById(id);
  if (!existing) return null;

  if (updates.currentStage) {
    existing.currentStage = updates.currentStage;
    existing.stages = buildStagesFromCurrent(updates.currentStage, hasHighFlag);
  }
  if (typeof updates.trustScore === 'number') existing.trustScore = updates.trustScore;
  if (updates.assignedVerifier !== undefined) existing.assignedVerifier = updates.assignedVerifier;
  if (updates.slaEta !== undefined) existing.slaEta = updates.slaEta;
  if (updates.verifierSummary !== undefined) existing.verifierSummary = updates.verifierSummary;
  if (updates.checklist) existing.checklist = updates.checklist;
  if (updates.riskFlags) existing.riskFlags = updates.riskFlags;

  await existing.save();
  return toDTO(existing.toObject() as unknown as Record<string, unknown>);
}
