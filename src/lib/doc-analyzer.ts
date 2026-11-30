export type LLMProvider = 'gemini' | 'nvidia' | 'auto';

export interface DocAnalysisResult {
  providerUsed: string;
  documentType: string;
  surveyNumber: string;
  pattaNumber: string;
  ownerName: string;
  location: string;
  extent: string;
  classification: string;
  encumbrancesFound: string[];
  trustScore: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  riskFlags: string[];
  summary: string;
  nextSteps: string[];
}

export const TN_SAMPLE_DOCUMENTS: {
  id: string;
  label: string;
  badge: string;
  text: string;
}[] = [
  {
    id: 'clean-patta',
    label: 'Clean Patta & Chitta Extract (Kelambakkam)',
    badge: 'Low Risk',
    text: `TAMIL NADU REVENUE DEPARTMENT - PATTA / CHITTA EXTRACT (TAMIL NILAM)
District: Chengalpattu | Taluk: Thiruporur | Village: Kelambakkam (042)
Patta No: 4892 | Classification: Dry (Punjai) - DTCP Approved Layout No. 114/2021
Owner / Pattadar Name: Rajeshwari Natarajan (W/o Natarajan)
Survey No: 214/3A | Subdivision: 3A2 | Extent: 0.02.23 Hectares (2400 Sq.ft / 5.51 Cents)
A-Register Remark: Clear Freehold Title. No Government Poramboke / Waterbody / Temple restriction.
EC Summary (1995-2025): Nil active encumbrances. All prior link deeds verified.`,
  },
  {
    id: 'ec-mortgage',
    label: '30-Yr EC with Unreleased Bank Mortgage (Madurai)',
    badge: 'High Risk',
    text: `REGISTRATION DEPARTMENT - TAMIL NADU (TNREGINET)
ENCUMBRANCE CERTIFICATE (FORM 15) - SRO: Melur
Village: Vellalur | Survey No: 76/4C | Patta No: 812 (Joint Patta: Murugan & Selvam)
Extent: 50 Cents (Wet / Nanjai)
Entry 1: Doc No. 1120/2009 - Sale Deed in favour of Murugan & Selvam.
Entry 2: Doc No. 412/2019 - Memorandum of Deposit of Title Deed (MODT / Mortgage) for Rs. 12,00,000 in favour of Melur Co-operative Urban Bank Ltd.
Note: No Release Deed / Discharge Receipt recorded as of 2025. Only Murugan listed as seller.`,
  },
  {
    id: 'deed-poramboke',
    label: 'Draft Sale Deed with Link & Classification Red Flags',
    badge: 'High Risk',
    text: `DRAFT SALE DEED - CHENNAI SOUTH
Vendor: K. Ramesh (acting via unregistered Power of Attorney dated 14-03-2012)
Property: Plot 9, Survey No. 88/2B, Pallikaranai Village, Sholinganallur Taluk, Chennai.
Extent: 1200 Sq.ft. Revenue Record Note: Adjoins Eri Poramboke (Lake Bed) boundary; Patta not mutated in vendor's name. Mother Deed prior to 2012 missing from handover docket.`,
  },
];

const SYSTEM_PROMPT = `You are a senior Tamil Nadu real-estate title & revenue-record legal analyst for PROPERTY24.
Analyze the provided Tamil Nadu land document text (Patta, Chitta, A-Register, FMB, TSLR, Encumbrance Certificate / EC, or Sale Deed) and return ONLY valid JSON matching this exact schema:
{
  "documentType": "string",
  "surveyNumber": "string",
  "pattaNumber": "string",
  "ownerName": "string",
  "location": "string (District, Taluk, Village)",
  "extent": "string",
  "classification": "string (e.g. Dry/Punjai, Wet/Nanjai, Natham, DTCP/CMDA)",
  "encumbrancesFound": ["string"],
  "trustScore": number (0 to 100),
  "riskLevel": "LOW" | "MEDIUM" | "HIGH",
  "riskFlags": ["string"],
  "summary": "2-sentence plain English assessment",
  "nextSteps": ["string", "string", "string"]
}
Be strict about Tamil Nadu red flags: unreleased MODT/mortgages, Joint Patta without all owners signing, unregistered PoA, Poramboke/Lake/Temple land, missing mother deeds, or court attachments.`;

function extractJSON(raw: string): Record<string, unknown> | null {
  const cleaned = raw
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/g, '')
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (!match) return null;
    try {
      return JSON.parse(match[0]);
    } catch {
      return null;
    }
  }
}

async function analyzeWithGemini(text: string): Promise<DocAnalysisResult | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [{ text: `${SYSTEM_PROMPT}\n\nDOCUMENT TEXT:\n${text}` }],
        },
      ],
      generationConfig: {
        temperature: 0.1,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!res.ok) {
    throw new Error(`Gemini API error: ${res.status}`);
  }
  const data = await res.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) return null;
  const parsed = extractJSON(rawText);
  if (!parsed) return null;

  return {
    providerUsed: 'Google Gemini (gemini-2.5-flash)',
    documentType: String(parsed.documentType || 'TN Land Document'),
    surveyNumber: String(parsed.surveyNumber || 'Not specified'),
    pattaNumber: String(parsed.pattaNumber || 'Not specified'),
    ownerName: String(parsed.ownerName || 'Not specified'),
    location: String(parsed.location || 'Tamil Nadu'),
    extent: String(parsed.extent || 'Not specified'),
    classification: String(parsed.classification || 'Unverified'),
    encumbrancesFound: Array.isArray(parsed.encumbrancesFound)
      ? parsed.encumbrancesFound.map(String)
      : [],
    trustScore: Math.max(0, Math.min(100, Number(parsed.trustScore ?? 50))),
    riskLevel: (parsed.riskLevel as DocAnalysisResult['riskLevel']) || 'MEDIUM',
    riskFlags: Array.isArray(parsed.riskFlags) ? parsed.riskFlags.map(String) : [],
    summary: String(parsed.summary || ''),
    nextSteps: Array.isArray(parsed.nextSteps) ? parsed.nextSteps.map(String) : [],
  };
}

async function analyzeWithNvidia(text: string): Promise<DocAnalysisResult | null> {
  const apiKey = process.env.NVIDIA_API_KEY;
  if (!apiKey) return null;

  const res = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'nvidia/nemotron-3.5-lightning-30b-a3b',
      temperature: 0.1,
      max_tokens: 1200,
      chat_template_kwargs: { enable_thinking: false },
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: `DOCUMENT TEXT:\n${text}` },
      ],
    }),
  });

  if (!res.ok) {
    throw new Error(`NVIDIA NIM API error: ${res.status}`);
  }
  const data = await res.json();
  const rawText = data?.choices?.[0]?.message?.content;
  if (!rawText) return null;
  const parsed = extractJSON(rawText);
  if (!parsed) return null;

  return {
    providerUsed: 'NVIDIA NIM (Nemotron-3.5-Lightning-30B)',
    documentType: String(parsed.documentType || 'TN Land Document'),
    surveyNumber: String(parsed.surveyNumber || 'Not specified'),
    pattaNumber: String(parsed.pattaNumber || 'Not specified'),
    ownerName: String(parsed.ownerName || 'Not specified'),
    location: String(parsed.location || 'Tamil Nadu'),
    extent: String(parsed.extent || 'Not specified'),
    classification: String(parsed.classification || 'Unverified'),
    encumbrancesFound: Array.isArray(parsed.encumbrancesFound)
      ? parsed.encumbrancesFound.map(String)
      : [],
    trustScore: Math.max(0, Math.min(100, Number(parsed.trustScore ?? 50))),
    riskLevel: (parsed.riskLevel as DocAnalysisResult['riskLevel']) || 'MEDIUM',
    riskFlags: Array.isArray(parsed.riskFlags) ? parsed.riskFlags.map(String) : [],
    summary: String(parsed.summary || ''),
    nextSteps: Array.isArray(parsed.nextSteps) ? parsed.nextSteps.map(String) : [],
  };
}

function deterministicTNParser(text: string): DocAnalysisResult {
  const lower = text.toLowerCase();

  const surveyMatch = text.match(/survey\s*(?:no|number)?[:.\s-]*([0-9]+\/[0-9A-Za-z]+)/i);
  const pattaMatch = text.match(/patta\s*(?:no|number)?[:.\s-]*([0-9A-Za-z-]+)/i);
  const extentMatch = text.match(/extent[:.\s-]*([^\n|]+)/i);
  const ownerMatch = text.match(/(?:owner|pattadar|vendor)[^:\n]*[:.\s-]+([^\n]+)/i);
  const districtMatch = text.match(/district[:.\s-]*([A-Za-z\s]+)/i);
  const talukMatch = text.match(/taluk[:.\s-]*([A-Za-z\s]+)/i);
  const villageMatch = text.match(/village[:.\s-]*([A-Za-z\s0-9()]+)/i);

  const riskFlags: string[] = [];
  const encumbrancesFound: string[] = [];
  let score = 92;

  if (lower.includes('mortgage') || lower.includes('modt') || lower.includes('hypothecation')) {
    if (!lower.includes('released') && !lower.includes('discharged') && !lower.includes('nil active')) {
      score -= 42;
      riskFlags.push('Active / unreleased bank mortgage (MODT) detected in EC.');
      encumbrancesFound.push('Unreleased Mortgage / MODT entry found');
    }
  }
  if (lower.includes('joint patta') || lower.includes('co-owner')) {
    score -= 18;
    riskFlags.push('Joint Patta detected — requires all co-pattadars to sign Sale Deed or execute Release Deed.');
  }
  if (lower.includes('poramboke') || lower.includes('lake') || lower.includes('eri') || lower.includes('temple')) {
    score -= 48;
    riskFlags.push('Poramboke / Waterbody / Restricted land boundary mentioned — high legal risk.');
  }
  if (lower.includes('unregistered power of attorney') || (lower.includes('poa') && lower.includes('unregistered'))) {
    score -= 25;
    riskFlags.push('Unregistered Power of Attorney in title chain (invalid for immovable property transfer).');
  }
  if (lower.includes('missing') && (lower.includes('mother deed') || lower.includes('link'))) {
    score -= 22;
    riskFlags.push('Missing Mother / Parent link deed — 30-year title chain incomplete.');
  }
  if (lower.includes('not mutated')) {
    score -= 15;
    riskFlags.push('Patta not yet mutated in current vendor’s name.');
  }

  score = Math.max(12, Math.min(98, score));
  const riskLevel: DocAnalysisResult['riskLevel'] =
    score >= 80 ? 'LOW' : score >= 55 ? 'MEDIUM' : 'HIGH';

  const documentType = lower.includes('encumbrance') || lower.includes('form 15')
    ? 'Encumbrance Certificate (EC)'
    : lower.includes('sale deed')
    ? 'Sale Deed'
    : 'Patta / Chitta Extract';

  const classification = lower.includes('dtcp')
    ? 'DTCP Approved Layout'
    : lower.includes('cmda')
    ? 'CMDA Approved'
    : lower.includes('nanjai') || lower.includes('wet')
    ? 'Wet (Nanjai)'
    : lower.includes('natham')
    ? 'Natham'
    : 'Dry (Punjai)';

  const locationParts = [
    districtMatch?.[1]?.trim(),
    talukMatch?.[1]?.trim(),
    villageMatch?.[1]?.trim(),
  ].filter(Boolean);

  return {
    providerUsed: 'PROPERTY24 TN Rule Engine (Fallback — Add Gemini/NVIDIA key for LLM)',
    documentType,
    surveyNumber: surveyMatch?.[1]?.trim() || 'Not detected',
    pattaNumber: pattaMatch?.[1]?.trim() || 'Not detected',
    ownerName: ownerMatch?.[1]?.trim() || 'Not detected',
    location: locationParts.length > 0 ? locationParts.join(', ') : 'Tamil Nadu',
    extent: extentMatch?.[1]?.trim() || 'Not detected',
    classification,
    encumbrancesFound:
      encumbrancesFound.length > 0 ? encumbrancesFound : ['No active mortgage keywords detected'],
    trustScore: score,
    riskLevel,
    riskFlags,
    summary:
      riskFlags.length === 0
        ? 'Document appears consistent with clean Tamil Nadu revenue/registration records. Proceed to on-ground FMB boundary survey and SRO token booking.'
        : `Detected ${riskFlags.length} critical title/encumbrance flag(s). Do not pay token advance until PROPERTY24 Ops & Advocate clear these items.`,
    nextSteps:
      riskFlags.length === 0
        ? [
            'Verify physical boundary stones against FMB sketch.',
            'Generate TNREGINET 7% Stamp Duty + 4% Registration e-Challan.',
            'Book Sub-Registrar Office (SRO) execution slot.',
          ]
        : [
            'Hold token payment immediately until seller resolves flagged items.',
            'Submit this parcel to PROPERTY24 Ops Team for certified TNREGINET & Tamil Nilam pull.',
            'Obtain Bank Discharge Receipt (MODT) or Co-owner Release Deed if applicable.',
          ],
  };
}

export async function analyzeTNDocument(
  text: string,
  preferredProvider: LLMProvider = 'auto'
): Promise<DocAnalysisResult> {
  if (preferredProvider === 'gemini' || preferredProvider === 'auto') {
    try {
      const geminiRes = await analyzeWithGemini(text);
      if (geminiRes) return geminiRes;
    } catch (err) {
      console.warn('[NilamTrust] Gemini call failed, trying next provider:', err);
    }
  }

  if (preferredProvider === 'nvidia' || preferredProvider === 'auto') {
    try {
      const nvidiaRes = await analyzeWithNvidia(text);
      if (nvidiaRes) return nvidiaRes;
    } catch (err) {
      console.warn('[NilamTrust] NVIDIA NIM call failed, using TN Rule Engine:', err);
    }
  }

  return deterministicTNParser(text);
}
