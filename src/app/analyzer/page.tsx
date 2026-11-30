'use client';

import { useState } from 'react';
import { FileSearch, Upload, Loader2, AlertTriangle, CheckCircle2, Sparkles } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import {
  TN_SAMPLE_DOCUMENTS,
  type DocAnalysisResult,
  type LLMProvider,
} from '@/lib/doc-analyzer';

export default function AnalyzerPage() {
  const [text, setText] = useState(TN_SAMPLE_DOCUMENTS[1].text);
  const [provider, setProvider] = useState<LLMProvider>('auto');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DocAnalysisResult | null>(null);

  async function handleAnalyze() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/analyze-doc', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, provider }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Analysis failed.');
        return;
      }
      setResult(data.result);
    } catch {
      setError('Network error while analyzing document.');
    } finally {
      setLoading(false);
    }
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setText(reader.result);
      }
    };
    reader.readAsText(file);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Patta, Chitta &amp; EC Risk Analyzer
        </h1>
        <p className="text-sm text-muted-foreground">
          Extract Survey No., Patta No., classification, and encumbrance red flags using Google Gemini or NVIDIA NIM.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-muted-foreground">Sample TN Records:</span>
        {TN_SAMPLE_DOCUMENTS.map((sample) => (
          <Button
            key={sample.id}
            variant="outline"
            size="sm"
            onClick={() => setText(sample.text)}
            className="text-xs"
          >
            {sample.label}
            <Badge
              variant={sample.badge === 'Low Risk' ? 'secondary' : 'destructive'}
              className="ml-2 text-[10px]"
            >
              {sample.badge}
            </Badge>
          </Button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Document Input</CardTitle>
            <CardDescription>
              Paste text from Tamil Nilam / TNREGINET or upload a `.txt` extract.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>LLM Engine</Label>
                <Select value={provider} onValueChange={(v) => setProvider(v as LLMProvider)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="auto">Auto (Gemini → NVIDIA → TN Rules)</SelectItem>
                    <SelectItem value="gemini">Google Gemini 2.5 Flash</SelectItem>
                    <SelectItem value="nvidia">NVIDIA NIM (Llama-3.1-70B)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="fileUpload">Upload `.txt` Extract</Label>
                <label
                  htmlFor="fileUpload"
                  className="flex h-9 cursor-pointer items-center justify-center gap-2 rounded-md border bg-muted/40 px-3 text-xs font-medium hover:bg-muted"
                >
                  <Upload className="h-3.5 w-3.5" />
                  Choose Text File
                </label>
                <input
                  id="fileUpload"
                  type="file"
                  accept=".txt,.csv,.md"
                  className="hidden"
                  onChange={handleFileUpload}
                />
              </div>
            </div>

            <Textarea
              rows={11}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste Tamil Nadu Patta, Chitta, EC, or Sale Deed text here..."
              className="font-mono text-xs leading-relaxed"
            />

            {error && (
              <p className="rounded-md border border-destructive/40 bg-destructive/5 px-3 py-2 text-xs text-destructive">
                {error}
              </p>
            )}

            <Button onClick={handleAnalyze} disabled={loading} className="w-full">
              {loading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="mr-2 h-4 w-4" />
              )}
              Run Title &amp; Risk Extraction
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Structured Extraction</CardTitle>
            <CardDescription>
              Automated red-flag scan before token advance.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!result ? (
              <div className="flex h-72 flex-col items-center justify-center text-center text-muted-foreground">
                <FileSearch className="mb-2 h-7 w-7" />
                <p className="text-sm font-medium text-foreground">No document analyzed yet</p>
                <p className="text-xs">Select a sample TN record or paste text and run.</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between rounded-md border bg-muted/40 p-3">
                  <div>
                    <span className="block text-[11px] uppercase tracking-wider text-muted-foreground">
                      {result.documentType}
                    </span>
                    <span className="text-xs text-muted-foreground">{result.providerUsed}</span>
                  </div>
                  <div className="text-right">
                    <span className="block text-[11px] text-muted-foreground">Trust Score</span>
                    <span className="text-lg font-semibold tabular-nums">
                      {result.trustScore}/100 ({result.riskLevel})
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-md border p-2.5">
                    <span className="block text-muted-foreground">Survey No.</span>
                    <span className="font-mono font-medium">{result.surveyNumber}</span>
                  </div>
                  <div className="rounded-md border p-2.5">
                    <span className="block text-muted-foreground">Patta No.</span>
                    <span className="font-mono font-medium">{result.pattaNumber}</span>
                  </div>
                  <div className="rounded-md border p-2.5">
                    <span className="block text-muted-foreground">Owner / Pattadar</span>
                    <span className="font-medium">{result.ownerName}</span>
                  </div>
                  <div className="rounded-md border p-2.5">
                    <span className="block text-muted-foreground">Classification</span>
                    <span className="font-medium">{result.classification}</span>
                  </div>
                  <div className="col-span-2 rounded-md border p-2.5">
                    <span className="block text-muted-foreground">Location &amp; Extent</span>
                    <span className="font-medium">
                      {result.location} • {result.extent}
                    </span>
                  </div>
                </div>

                <Separator />

                {result.riskFlags.length > 0 ? (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-destructive">
                      Red Flags Detected
                    </p>
                    {result.riskFlags.map((flag, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/5 p-2.5 text-xs"
                      >
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-destructive" />
                        <span>{flag}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex items-center gap-2 rounded-md border bg-muted/40 p-2.5 text-xs">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                    <span>No major Tamil Nadu revenue or encumbrance red flags found.</span>
                  </div>
                )}

                <div className="space-y-1">
                  <p className="text-xs font-semibold">Assessment</p>
                  <p className="text-xs leading-relaxed text-muted-foreground">{result.summary}</p>
                </div>

                {result.nextSteps.length > 0 && (
                  <div className="space-y-1">
                    <p className="text-xs font-semibold">Recommended Next Steps</p>
                    <ul className="list-disc pl-4 text-xs text-muted-foreground space-y-0.5">
                      {result.nextSteps.map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
