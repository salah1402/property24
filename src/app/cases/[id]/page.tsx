'use client';

import { Suspense, useEffect, useState, use } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Clock,
  CircleDot,
  RefreshCw,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { calculateTNRegistrationCosts, formatINR } from '@/lib/tn-calculator';
import { FmbParcelSketch } from '@/components/FmbParcelSketch';
import type { LandCaseDTO } from '@/types/land';

export default function CaseTrackerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl space-y-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-80 w-full" />
        </div>
      }
    >
      <CaseTrackerContent params={params} />
    </Suspense>
  );
}

function CaseTrackerContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [landCase, setLandCase] = useState<LandCaseDTO | null>(null);
  const [loading, setLoading] = useState(true);

  async function fetchCase() {
    setLoading(true);
    try {
      const res = await fetch(`/api/cases/${id}`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setLandCase(data.case);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchCase();
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl space-y-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }

  if (!landCase) {
    return (
      <div className="mx-auto max-w-2xl py-16 text-center space-y-4">
        <h1 className="text-lg font-semibold">Verification Case Not Found</h1>
        <Button variant="outline" render={<Link href="/" />}>
          Return to Land Dockets
        </Button>
      </div>
    );
  }

  const costs = calculateTNRegistrationCosts(
    landCase.askingPriceInr,
    landCase.guidelineValueInr,
    'sale'
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          variant="ghost"
          size="sm"
          className="-ml-2"
          nativeButton={false}
          render={<Link href="/" />}
        >
          <ArrowLeft className="mr-1.5 h-4 w-4" />
          All Dockets
        </Button>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={fetchCase}>
            <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
            Refresh
          </Button>
          <Button
            size="sm"
            variant="outline"
            nativeButton={false}
            render={<Link href="/ops" />}
          >
            Open in Ops Workbench
          </Button>
        </div>
      </div>

      {/* Header Card */}
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline" className="font-mono">
                  {landCase.caseCode}
                </Badge>
                <Badge variant="secondary">{landCase.classification}</Badge>
                <span className="text-xs text-muted-foreground">{landCase.sro}</span>
              </div>
              <h1 className="text-xl font-semibold tracking-tight">{landCase.title}</h1>
              <p className="text-sm text-muted-foreground">
                {landCase.village}, {landCase.taluk}, {landCase.district} •{' '}
                <span className="font-mono text-foreground">Survey {landCase.surveyNo}</span> •{' '}
                <span className="font-mono text-foreground">
                  Patta #{landCase.pattaNo || 'Pending'}
                </span>
              </p>
            </div>

            <div className="flex items-center gap-4 rounded-md border bg-muted/40 px-4 py-2.5">
              <div>
                <span className="block text-[11px] uppercase tracking-wider text-muted-foreground">
                  Trust Score
                </span>
                <span className="text-xl font-semibold tabular-nums">
                  {landCase.trustScore}/100
                </span>
              </div>
              <Separator orientation="vertical" className="h-8" />
              <div>
                <span className="block text-[11px] uppercase tracking-wider text-muted-foreground">
                  Assigned Ops
                </span>
                <span className="text-sm font-medium">{landCase.assignedVerifier}</span>
              </div>
            </div>
          </div>

          <div className="rounded-md border bg-muted/30 p-3 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">Ops Note: </span>
            {landCase.verifierSummary}
          </div>

          {landCase.riskFlags.length > 0 && (
            <div className="space-y-2">
              {landCase.riskFlags.map((flag) => (
                <div
                  key={flag.id}
                  className="flex items-start gap-2.5 rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
                  <div>
                    <p className="font-medium text-destructive">{flag.title}</p>
                    <p className="text-xs text-muted-foreground">{flag.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* 7-Stage Pipeline */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">7-Stage Pre-Registration Pipeline</CardTitle>
              <CardDescription>
                Live progress from Tamil Nilam &amp; TNREGINET verification to SRO execution.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {landCase.stages.map((stage, idx) => (
                <div key={stage.key} className="flex items-start gap-3">
                  <div className="mt-0.5">
                    {stage.status === 'completed' ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    ) : stage.status === 'flagged' ? (
                      <AlertTriangle className="h-4 w-4 text-destructive" />
                    ) : stage.status === 'in_progress' ? (
                      <CircleDot className="h-4 w-4 text-amber-600" />
                    ) : (
                      <Clock className="h-4 w-4 text-muted-foreground/40" />
                    )}
                  </div>
                  <div className="flex-1 border-b pb-3 last:border-0 last:pb-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-medium">
                        {idx + 1}. {stage.label}
                      </p>
                      <Badge variant="outline" className="text-[11px] font-normal">
                        {stage.tamilRef}
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">{stage.description}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* TN Document Vault Table */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Tamil Nadu Document Vault</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Document</TableHead>
                    <TableHead>Reference</TableHead>
                    <TableHead className="text-right">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {landCase.checklist.map((doc) => (
                    <TableRow key={doc.id}>
                      <TableCell>
                        <div className="font-medium text-sm">{doc.name}</div>
                        {doc.remarks && (
                          <div className="text-xs text-muted-foreground">{doc.remarks}</div>
                        )}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {doc.referenceNo || '—'}
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge
                          variant={
                            doc.status === 'flagged'
                              ? 'destructive'
                              : doc.status === 'verified'
                              ? 'default'
                              : 'secondary'
                          }
                          className="capitalize"
                        >
                          {doc.status.replace('_', ' ')}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        {/* Right: FMB Sketch + Costing */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">FMB Survey &amp; Revenue Reference</CardTitle>
              <CardDescription>
                {landCase.village} • Survey {landCase.surveyNo}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <FmbParcelSketch
                surveyNo={landCase.surveyNo}
                subdivisionNo={landCase.subdivisionNo}
                pattaNo={landCase.pattaNo}
                areaSqFt={landCase.areaSqFt}
                areaCents={landCase.areaCents}
                classification={landCase.classification}
                village={landCase.village}
              />
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-md border p-2">
                  <span className="block text-muted-foreground">Patta No.</span>
                  <span className="font-mono font-medium">#{landCase.pattaNo || 'Pending'}</span>
                </div>
                <div className="rounded-md border p-2">
                  <span className="block text-muted-foreground">Chitta Ref</span>
                  <span className="font-mono font-medium truncate block">
                    {landCase.chittaRef || 'Pending'}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">TN Registration Costing</CardTitle>
              <CardDescription>7% Stamp Duty + 4% Registration Fee</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Consideration Value</span>
                <span className="font-mono tabular-nums">{formatINR(costs.considerationValue)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Guideline Value</span>
                <span className="font-mono tabular-nums">{formatINR(costs.guidelineValue)}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-muted-foreground">Stamp Duty (7%)</span>
                <span className="font-mono tabular-nums">{formatINR(costs.stampDutyAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Registration Fee (4%)</span>
                <span className="font-mono tabular-nums">
                  {formatINR(costs.registrationFeeAmount)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">PROPERTY24 Ops + Legal</span>
                <span className="font-mono tabular-nums">
                  {formatINR(costs.nilamTrustPackageFee)}
                </span>
              </div>
              <Separator />
              <div className="flex justify-between font-semibold">
                <span>Total Outlay</span>
                <span className="font-mono tabular-nums">
                  {formatINR(costs.allInAcquisitionCost)}
                </span>
              </div>
              <div className="rounded-md border bg-muted/40 p-3 text-xs text-muted-foreground">
                Saves <span className="font-semibold text-foreground">{formatINR(costs.netSavingsVsBroker)}</span>{' '}
                compared to a traditional 2% broker commission ({formatINR(costs.traditionalBrokerFee)}).
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
