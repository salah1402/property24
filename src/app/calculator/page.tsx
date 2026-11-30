'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import {
  calculateTNRegistrationCosts,
  formatINR,
  type TNDeedType,
} from '@/lib/tn-calculator';

export default function TNCalculatorPage() {
  const [consideration, setConsideration] = useState(4500000);
  const [guideline, setGuideline] = useState(3800000);
  const [deedType, setDeedType] = useState<TNDeedType>('sale');

  const result = calculateTNRegistrationCosts(consideration, guideline, deedType);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          TN Stamp Duty &amp; Registration Calculator
        </h1>
        <p className="text-sm text-muted-foreground">
          TNREGINET calculates charges on the higher of Consideration Value or Guideline Value.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Property Inputs</CardTitle>
            <CardDescription>Select deed type and enter values in INR.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="deedType">Deed / Instrument Type</Label>
              <Select value={deedType} onValueChange={(v) => setDeedType(v as TNDeedType)}>
                <SelectTrigger id="deedType">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sale">Sale Deed (7% Stamp + 4% Reg.)</SelectItem>
                  <SelectItem value="settlement_family">
                    Family Settlement Deed (1% capped)
                  </SelectItem>
                  <SelectItem value="partition">Partition Deed (1% capped)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="consideration">Sale Consideration (₹)</Label>
              <Input
                id="consideration"
                type="number"
                value={consideration}
                onChange={(e) => setConsideration(Number(e.target.value) || 0)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="guideline">TNREGINET Guideline Value (₹)</Label>
              <Input
                id="guideline"
                type="number"
                value={guideline}
                onChange={(e) => setGuideline(Number(e.target.value) || 0)}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Cost &amp; Savings Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Taxable Base (Max of both)</span>
              <span className="font-mono font-medium tabular-nums">
                {formatINR(result.taxableBaseValue)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">
                Stamp Duty ({Math.round(result.stampDutyRate * 100)}%)
              </span>
              <span className="font-mono tabular-nums">{formatINR(result.stampDutyAmount)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">
                Registration Fee ({Math.round(result.registrationFeeRate * 100)}%)
              </span>
              <span className="font-mono tabular-nums">
                {formatINR(result.registrationFeeAmount)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">PROPERTY24 Full Verification</span>
              <span className="font-mono tabular-nums">
                {formatINR(result.nilamTrustPackageFee)}
              </span>
            </div>
            <Separator />
            <div className="flex justify-between text-base font-semibold">
              <span>Total All-In Outlay</span>
              <span className="font-mono tabular-nums">
                {formatINR(result.allInAcquisitionCost)}
              </span>
            </div>
            <div className="rounded-md border bg-muted/40 p-3 text-xs text-muted-foreground">
              Net savings of{' '}
              <span className="font-semibold text-foreground">
                {formatINR(result.netSavingsVsBroker)}
              </span>{' '}
              vs. a 2% local broker fee ({formatINR(result.traditionalBrokerFee)}).
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
