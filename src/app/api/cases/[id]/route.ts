import { NextRequest, NextResponse } from 'next/server';
import { getLandCaseById, updateLandCase } from '@/lib/case-repository';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const landCase = await getLandCaseById(id);
    if (!landCase) {
      return NextResponse.json({ error: 'Case not found' }, { status: 404 });
    }
    return NextResponse.json({ case: landCase });
  } catch (err) {
    console.error('[GET /api/cases/[id]]', err);
    return NextResponse.json({ error: 'Failed to fetch case' }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const updates = await req.json();
    const updated = await updateLandCase(id, updates);
    if (!updated) {
      return NextResponse.json({ error: 'Case not found' }, { status: 404 });
    }
    return NextResponse.json({ case: updated });
  } catch (err) {
    console.error('[PATCH /api/cases/[id]]', err);
    return NextResponse.json({ error: 'Failed to update case' }, { status: 500 });
  }
}
