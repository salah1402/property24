'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  AlertTriangle,
  Clock,
  Save,
  ExternalLink,
  Loader2,
  Plus,
  Trash2,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import {
  TN_STAGE_TEMPLATES,
  type DocCheckStatus,
  type LandCaseDTO,
  type VerificationStageKey,
} from '@/types/land';

export default function OpsWorkbenchPage() {
  const [cases, setCases] = useState<LandCaseDTO[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [draft, setDraft] = useState<LandCaseDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [newFlagTitle, setNewFlagTitle] = useState('');
  const [newFlagDetail, setNewFlagDetail] = useState('');

  async function loadAll() {
    setLoading(true);
    try {
      const res = await fetch('/api/cases', { cache: 'no-store' });
      const data = await res.json();
      const list: LandCaseDTO[] = data.cases ?? [];
      setCases(list);
      if (list.length > 0 && !selectedId) {
        setSelectedId(list[0].id);
        setDraft(list[0]);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  function selectCase(c: LandCaseDTO) {
    setSelectedId(c.id);
    setDraft(structuredClone(c));
    setSavedMsg(null);
  }

  function updateChecklistStatus(docId: string, status: DocCheckStatus) {
    if (!draft) return;
    setDraft({
      ...draft,
      checklist: draft.checklist.map((item) =>
        item.id === docId ? { ...item, status } : item
      ),
    });
  }

  function updateChecklistRemarks(docId: string, remarks: string) {
    if (!draft) return;
    setDraft({
      ...draft,
      checklist: draft.checklist.map((item) =>
        item.id === docId ? { ...item, remarks } : item
      ),
    });
  }

  function addRiskFlag() {
    if (!draft || !newFlagTitle.trim()) return;
    setDraft({
      ...draft,
      riskFlags: [
        ...draft.riskFlags,
        {
          id: `rf-${Date.now()}`,
          severity: 'high',
          title: newFlagTitle.trim(),
          detail: newFlagDetail.trim() || 'Flagged by Ops Verifier during due diligence.',
        },
      ],
    });
    setNewFlagTitle('');
    setNewFlagDetail('');
  }

  function removeRiskFlag(flagId: string) {
    if (!draft) return;
    setDraft({
      ...draft,
      riskFlags: draft.riskFlags.filter((f) => f.id !== flagId),
    });
  }

  async function handleSave() {
    if (!draft) return;
    setSaving(true);
    setSavedMsg(null);
    try {
      const res = await fetch(`/api/cases/${draft.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentStage: draft.currentStage,
          trustScore: draft.trustScore,
          assignedVerifier: draft.assignedVerifier,
          slaEta: draft.slaEta,
          verifierSummary: draft.verifierSummary,
          checklist: draft.checklist,
          riskFlags: draft.riskFlags,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const updated: LandCaseDTO = data.case;
        setDraft(updated);
        setCases((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
        setSavedMsg('Published. Buyer live tracker updated.');
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Ops &amp; Legal Workbench</h1>
          <p className="text-sm text-muted-foreground">
            Back-office queue for Tamil Nadu field surveyors and advocates. Changes sync live to the buyer tracker.
          </p>
        </div>
        {draft && (
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={<Link href={`/cases/${draft.id}`} />}
          >
            View Buyer Tracker
            <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-4">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Verification Queue ({cases.length})</CardTitle>
            <CardDescription>Select a parcel to inspect.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {loading ? (
              <div className="space-y-2">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            ) : (
              cases.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => selectCase(c)}
                  className={`w-full rounded-md border p-3 text-left transition-colors ${
                    selectedId === c.id
                      ? 'border-primary bg-muted/60'
                      : 'border-border bg-card hover:bg-muted/30'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-muted-foreground">{c.caseCode}</span>
                    <Badge variant="outline" className="text-[10px] font-mono">
                      {c.trustScore}/100
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm font-medium line-clamp-1">{c.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {c.village}, {c.district} • S.No {c.surveyNo}
                  </p>
                </button>
              ))
            )}
          </CardContent>
        </Card>

        <div className="lg:col-span-8">
          {!draft ? (
            <Card className="p-12 text-center text-sm text-muted-foreground">
              Select a case from the queue to begin verification.
            </Card>
          ) : (
            <Card>
              <CardHeader className="border-b">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="font-mono">
                        {draft.caseCode}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {draft.district} / {draft.taluk} / {draft.village}
                      </span>
                    </div>
                    <CardTitle className="mt-1 text-lg">{draft.title}</CardTitle>
                  </div>

                  <Button onClick={handleSave} disabled={saving} size="sm">
                    {saving ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="mr-2 h-4 w-4" />
                    )}
                    Publish Update
                  </Button>
                </div>
                {savedMsg && (
                  <p className="mt-2 text-xs font-medium text-emerald-600">{savedMsg}</p>
                )}
              </CardHeader>

              <CardContent className="space-y-6 pt-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <Label>Pipeline Stage</Label>
                    <Select
                      value={draft.currentStage}
                      onValueChange={(v) =>
                        setDraft({ ...draft, currentStage: v as VerificationStageKey })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {TN_STAGE_TEMPLATES.map((st, idx) => (
                          <SelectItem key={st.key} value={st.key}>
                            {idx + 1}. {st.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="trustScore">Trust Score (0–100)</Label>
                    <Input
                      id="trustScore"
                      type="number"
                      min={0}
                      max={100}
                      value={draft.trustScore}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          trustScore: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                        })
                      }
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="verifier">Assigned Verifier</Label>
                    <Input
                      id="verifier"
                      value={draft.assignedVerifier}
                      onChange={(e) => setDraft({ ...draft, assignedVerifier: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="summary">Ops Verifier Summary</Label>
                  <Textarea
                    id="summary"
                    rows={2}
                    value={draft.verifierSummary}
                    onChange={(e) => setDraft({ ...draft, verifierSummary: e.target.value })}
                  />
                </div>

                <Separator />

                <div className="space-y-3">
                  <h3 className="text-sm font-medium">Tamil Nadu Document &amp; Field Checklist</h3>
                  <div className="space-y-2.5">
                    {draft.checklist.map((doc) => (
                      <div key={doc.id} className="rounded-md border p-3 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-sm font-medium">{doc.name}</span>
                          <div className="flex items-center gap-1">
                            <Button
                              type="button"
                              size="sm"
                              variant={doc.status === 'verified' ? 'default' : 'outline'}
                              className="h-7 text-xs"
                              onClick={() => updateChecklistStatus(doc.id, 'verified')}
                            >
                              <CheckCircle2 className="mr-1 h-3 w-3" />
                              Verified
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant={doc.status === 'pending' ? 'secondary' : 'outline'}
                              className="h-7 text-xs"
                              onClick={() => updateChecklistStatus(doc.id, 'pending')}
                            >
                              <Clock className="mr-1 h-3 w-3" />
                              Pending
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant={doc.status === 'flagged' ? 'destructive' : 'outline'}
                              className="h-7 text-xs"
                              onClick={() => updateChecklistStatus(doc.id, 'flagged')}
                            >
                              <AlertTriangle className="mr-1 h-3 w-3" />
                              Flag
                            </Button>
                          </div>
                        </div>
                        <Input
                          placeholder="Verifier remark (e.g., Patta #4892 matches Tamil Nilam)"
                          value={doc.remarks || ''}
                          onChange={(e) => updateChecklistRemarks(doc.id, e.target.value)}
                          className="h-8 text-xs"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                <div className="space-y-3">
                  <h3 className="text-sm font-medium">Legal Risk Flags</h3>
                  {draft.riskFlags.map((flag) => (
                    <div
                      key={flag.id}
                      className="flex items-start justify-between gap-3 rounded-md border border-destructive/40 bg-destructive/5 p-3 text-xs"
                    >
                      <div>
                        <p className="font-medium text-destructive">{flag.title}</p>
                        <p className="text-muted-foreground">{flag.detail}</p>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => removeRiskFlag(flag.id)}
                        className="h-7 px-2 text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  ))}

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-5">
                    <Input
                      placeholder="Risk flag title"
                      value={newFlagTitle}
                      onChange={(e) => setNewFlagTitle(e.target.value)}
                      className="sm:col-span-2 text-xs"
                    />
                    <Input
                      placeholder="Detail for buyer"
                      value={newFlagDetail}
                      onChange={(e) => setNewFlagDetail(e.target.value)}
                      className="sm:col-span-2 text-xs"
                    />
                    <Button type="button" variant="outline" size="sm" onClick={addRiskFlag}>
                      <Plus className="mr-1 h-3.5 w-3.5" />
                      Add Flag
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
