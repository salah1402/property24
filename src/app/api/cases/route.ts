import { NextRequest, NextResponse } from 'next/server';
import { createLandCase, listLandCases } from '@/lib/case-repository';
import type { TNClassification } from '@/types/land';

export async function GET() {
  try {
    const result = await listLandCases();
    return NextResponse.json(result);
  } catch (err) {
    console.error('[GET /api/cases]', err);
    return NextResponse.json({ error: 'Failed to load land cases' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      title,
      buyerName,
      buyerPhone,
      district,
      taluk,
      village,
      sro,
      surveyNo,
      subdivisionNo,
      pattaNo,
      classification,
      areaSqFt,
      guidelineValueInr,
      askingPriceInr,
    } = body;

    if (!title || !buyerName || !district || !taluk || !village || !surveyNo) {
      return NextResponse.json(
        { error: 'Missing required Tamil Nadu parcel fields (title, buyerName, district, taluk, village, surveyNo).' },
        { status: 400 }
      );
    }

    const created = await createLandCase({
      title: String(title),
      buyerName: String(buyerName),
      buyerPhone: buyerPhone ? String(buyerPhone) : undefined,
      district: String(district),
      taluk: String(taluk),
      village: String(village),
      sro: sro ? String(sro) : undefined,
      surveyNo: String(surveyNo),
      subdivisionNo: subdivisionNo ? String(subdivisionNo) : undefined,
      pattaNo: pattaNo ? String(pattaNo) : undefined,
      classification: (classification as TNClassification) || 'Dry (Punjai)',
      areaSqFt: Number(areaSqFt) || 1200,
      guidelineValueInr: guidelineValueInr ? Number(guidelineValueInr) : undefined,
      askingPriceInr: Number(askingPriceInr) || 2500000,
    });

    return NextResponse.json({ case: created }, { status: 201 });
  } catch (err) {
    console.error('[POST /api/cases]', err);
    return NextResponse.json({ error: 'Failed to create verification case' }, { status: 500 });
  }
}
