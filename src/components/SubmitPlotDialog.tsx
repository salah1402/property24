'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { TNClassification } from '@/types/land';

export function SubmitPlotDialog({ onCreated }: { onCreated?: () => void }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [district, setDistrict] = useState('Chengalpattu');
  const [taluk, setTaluk] = useState('');
  const [village, setVillage] = useState('');
  const [sro, setSro] = useState('');
  const [surveyNo, setSurveyNo] = useState('');
  const [subdivisionNo, setSubdivisionNo] = useState('');
  const [pattaNo, setPattaNo] = useState('');
  const [classification, setClassification] = useState<TNClassification>('DTCP Approved Layout');
  const [areaSqFt, setAreaSqFt] = useState('1800');
  const [askingPriceInr, setAskingPriceInr] = useState('3500000');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch('/api/cases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title || `${village} Survey ${surveyNo} Plot`,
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
          areaSqFt: Number(areaSqFt),
          askingPriceInr: Number(askingPriceInr),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to submit verification request.');
        return;
      }

      setOpen(false);
      onCreated?.();
      if (data.case?.id) {
        router.push(`/cases/${data.case.id}`);
      }
    } catch {
      setError('Network error while submitting request.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button size="sm" className="bg-[#3C2EB3] hover:bg-[#2D218D] text-white rounded-lg">
            <Plus className="mr-1.5 h-4 w-4" />
            Verify Your Plot
          </Button>
        }
      />
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Submit Tamil Nadu Land for Pre-Registration Verification</DialogTitle>
          <DialogDescription>
            Found a plot offline or via a local broker? Enter the Survey Number &amp; Village details.
            Our ops &amp; legal team will pull Patta, Chitta, FMB, and 30-year EC.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="title">Plot / Property Label</Label>
              <Input
                id="title"
                required
                placeholder="e.g., Kelambakkam East Facing 1800 Sq.ft Plot"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="buyerName">Buyer Name</Label>
              <Input
                id="buyerName"
                required
                placeholder="e.g., Vigneshwaran S"
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="buyerPhone">Phone (Optional)</Label>
              <Input
                id="buyerPhone"
                placeholder="+91 98400 XXXXX"
                value={buyerPhone}
                onChange={(e) => setBuyerPhone(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="district">District (TN)</Label>
              <Input
                id="district"
                required
                placeholder="Chengalpattu"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="taluk">Taluk</Label>
              <Input
                id="taluk"
                required
                placeholder="Thiruporur"
                value={taluk}
                onChange={(e) => setTaluk(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="village">Revenue Village</Label>
              <Input
                id="village"
                required
                placeholder="Kelambakkam"
                value={village}
                onChange={(e) => setVillage(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="sro">Sub-Registrar Office (SRO)</Label>
              <Input
                id="sro"
                placeholder="Thiruporur SRO"
                value={sro}
                onChange={(e) => setSro(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="surveyNo">Survey No.</Label>
              <Input
                id="surveyNo"
                required
                placeholder="142/3B"
                value={surveyNo}
                onChange={(e) => setSurveyNo(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pattaNo">Patta / TSLR No. (If known)</Label>
              <Input
                id="pattaNo"
                placeholder="e.g., 4892"
                value={pattaNo}
                onChange={(e) => setPattaNo(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label>Land Classification</Label>
              <Select
                value={classification}
                onValueChange={(v) => setClassification(v as TNClassification)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="DTCP Approved Layout">DTCP Approved Layout</SelectItem>
                  <SelectItem value="CMDA Approved">CMDA Approved</SelectItem>
                  <SelectItem value="Dry (Punjai)">Dry (Punjai)</SelectItem>
                  <SelectItem value="Wet (Nanjai)">Wet (Nanjai)</SelectItem>
                  <SelectItem value="Natham">Natham</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="areaSqFt">Extent (Sq.ft)</Label>
              <Input
                id="areaSqFt"
                type="number"
                required
                value={areaSqFt}
                onChange={(e) => setAreaSqFt(e.target.value)}
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="askingPrice">Agreed / Asking Price (INR ₹)</Label>
              <Input
                id="askingPrice"
                type="number"
                required
                value={askingPriceInr}
                onChange={(e) => setAskingPriceInr(e.target.value)}
              />
            </div>
          </div>

          {error && (
            <p className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {error}
            </p>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Verification Case
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
