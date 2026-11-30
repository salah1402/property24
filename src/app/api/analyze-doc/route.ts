import { NextRequest, NextResponse } from 'next/server';
import { analyzeTNDocument, type LLMProvider } from '@/lib/doc-analyzer';

export async function POST(req: NextRequest) {
  try {
    const { text, provider } = await req.json();
    if (!text || typeof text !== 'string' || text.trim().length < 20) {
      return NextResponse.json(
        { error: 'Please provide at least 20 characters of Patta, Chitta, EC, or Sale Deed text.' },
        { status: 400 }
      );
    }

    const result = await analyzeTNDocument(text, (provider as LLMProvider) || 'auto');
    return NextResponse.json({ result });
  } catch (err) {
    console.error('[POST /api/analyze-doc]', err);
    return NextResponse.json({ error: 'Document analysis failed' }, { status: 500 });
  }
}
