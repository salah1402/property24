export type TNClassification =
  | 'DTCP Approved Layout'
  | 'CMDA Approved'
  | 'Dry (Punjai)'
  | 'Wet (Nanjai)'
  | 'Natham';

export type VerificationStageKey =
  | 'INTAKE'
  | 'REVENUE_RECORDS'
  | 'ENCUMBRANCE_CHECK'
  | 'PHYSICAL_SURVEY'
  | 'LEGAL_OPINION'
  | 'DEED_AND_DUTY'
  | 'REGISTRATION_READY';

export type StageStatus = 'completed' | 'in_progress' | 'pending' | 'flagged';

export type DocCheckStatus = 'verified' | 'pending' | 'flagged' | 'not_applicable';

export interface PipelineStage {
  key: VerificationStageKey;
  label: string;
  tamilRef: string;
  description: string;
  status: StageStatus;
  updatedAt?: string;
}

export interface DocumentChecklistItem {
  id: string;
  name: string;
  category: 'Revenue' | 'Registration' | 'Approval' | 'Field & Legal';
  status: DocCheckStatus;
  referenceNo?: string;
  remarks?: string;
}

export interface RiskFlag {
  id: string;
  severity: 'high' | 'medium' | 'low';
  title: string;
  detail: string;
}

export interface LandCaseDTO {
  id: string;
  caseCode: string;
  title: string;
  sourceType: 'marketplace' | 'external_request';
  buyerName?: string;
  buyerPhone?: string;
  district: string;
  taluk: string;
  village: string;
  sro: string;
  surveyNo: string;
  subdivisionNo?: string;
  pattaNo?: string;
  chittaRef?: string;
  classification: TNClassification;
  areaSqFt: number;
  areaCents: number;
  guidelineValueInr: number;
  askingPriceInr: number;
  trustScore: number;
  currentStage: VerificationStageKey;
  assignedVerifier: string;
  slaEta: string;
  verifierSummary: string;
  stages: PipelineStage[];
  checklist: DocumentChecklistItem[];
  riskFlags: RiskFlag[];
  createdAt: string;
  updatedAt: string;
}

export const TN_STAGE_TEMPLATES: Omit<PipelineStage, 'status'>[] = [
  {
    key: 'INTAKE',
    label: 'Case Intake & Document Collection',
    tamilRef: 'Initial Submission',
    description: 'Buyer submits Survey No. / Village details or preliminary seller copies.',
  },
  {
    key: 'REVENUE_RECORDS',
    label: 'Revenue Records Verification',
    tamilRef: 'Patta, Chitta, A-Register & FMB',
    description: 'Cross-check Tamil Nilam / e-Services portal for owner name, extent & subdivision.',
  },
  {
    key: 'ENCUMBRANCE_CHECK',
    label: '30-Year Encumbrance Search',
    tamilRef: 'TNREGINET EC (1995–Present)',
    description: 'Trace all registered sale deeds, mortgages, release deeds, and court attachments.',
  },
  {
    key: 'PHYSICAL_SURVEY',
    label: 'On-Ground FMB & Boundary Survey',
    tamilRef: 'Field Measurement Book',
    description: 'Field surveyor verifies physical boundaries, road access, and zero encroachment.',
  },
  {
    key: 'LEGAL_OPINION',
    label: 'Advocate Title Opinion & Approvals',
    tamilRef: 'Mother Deeds + DTCP / CMDA',
    description: 'Empaneled property lawyer verifies 30-year chain of title and layout approval.',
  },
  {
    key: 'DEED_AND_DUTY',
    label: 'Draft Sale Deed & Stamp Duty',
    tamilRef: '7% Stamp + 4% Reg. Fee',
    description: 'Prepare final Sale Deed draft, verify PAN/Aadhaar, and generate e-Challan.',
  },
  {
    key: 'REGISTRATION_READY',
    label: 'SRO Token & Registration Ready',
    tamilRef: 'Sub-Registrar Office',
    description: 'Slot booked at local SRO with verified docket ready for biometric execution.',
  },
];

export const TN_DEFAULT_CHECKLIST: Omit<DocumentChecklistItem, 'status'>[] = [
  { id: 'patta', name: 'Computerized Patta (Tamil Nilam)', category: 'Revenue' },
  { id: 'chitta', name: 'Chitta & A-Register Extract', category: 'Revenue' },
  { id: 'fmb', name: 'FMB Sketch (Field Measurement Book)', category: 'Revenue' },
  { id: 'ec', name: 'Encumbrance Certificate (30 Years)', category: 'Registration' },
  { id: 'parent_deed', name: 'Parent / Mother Deeds (Link Docs)', category: 'Registration' },
  { id: 'approval', name: 'DTCP / CMDA / Local Body Approval', category: 'Approval' },
  { id: 'survey_report', name: 'Physical Boundary & Access Report', category: 'Field & Legal' },
  { id: 'legal_opinion', name: 'Advocate Written Legal Opinion', category: 'Field & Legal' },
];
