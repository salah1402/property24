'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Search,
  MapPin,
  ShieldCheck,
  AlertTriangle,
  Clock,
  ArrowRight,
  FileSearch,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SubmitPlotDialog } from '@/components/SubmitPlotDialog';
import { getPlotImageUrl } from '@/lib/plot-images';
import { formatINR } from '@/lib/tn-calculator';
import type { LandCaseDTO } from '@/types/land';

const CHENNAI_TALUKS = [
  'All',
  'Sholinganallur',
  'Velachery',
  'Ambattur',
  'Tambaram',
  'Maduravoyal',
  'Madhavaram',
];

export default function LandlyHomePage() {
  const [cases, setCases] = useState<LandCaseDTO[]>([]);
  const [storage, setStorage] = useState<'mongodb' | 'memory'>('memory');
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'marketplace' | 'external_request'>('all');
  const [districtFilter, setDistrictFilter] = useState('All');
  const [query, setQuery] = useState('');

  async function loadCases() {
    setLoading(true);
    try {
      const res = await fetch('/api/cases', { cache: 'no-store' });
      const data = await res.json();
      setCases(data.cases ?? []);
      setStorage(data.storage ?? 'memory');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCases();
  }, []);

  const filtered = cases.filter((c) => {
    const matchesTab = filter === 'all' ? true : c.sourceType === filter;
    const matchesTaluk =
      districtFilter === 'All' || c.taluk.toLowerCase() === districtFilter.toLowerCase();
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      c.title.toLowerCase().includes(q) ||
      c.district.toLowerCase().includes(q) ||
      c.taluk.toLowerCase().includes(q) ||
      c.village.toLowerCase().includes(q) ||
      c.surveyNo.toLowerCase().includes(q) ||
      (c.pattaNo ?? '').toLowerCase().includes(q);
    return matchesTab && matchesTaluk && matchesQuery;
  });

  return (
    <div className="space-y-12 pb-16">
      {/* Landly-Style Hero & Search Bar */}
      <section className="border-b border-slate-200/80 bg-gradient-to-b from-[#F8F6FF] via-[#F2EEFF]/60 to-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="mx-auto max-w-3xl text-center space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#3C2EB3]/20 bg-white px-3.5 py-1 text-xs font-medium text-[#3C2EB3] shadow-xs">
              <Sparkles className="h-3.5 w-3.5" />
              AI-Powered Chennai Land Pre-Registration Portal
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-[#24195D] sm:text-5xl">
              Buy verified Chennai land without broker guesswork.
            </h1>
            <p className="mx-auto max-w-2xl text-sm text-slate-600 sm:text-base">
              Every plot goes through Patta, Chitta, FMB Survey, 30-Year TNREGINET EC, and Advocate
              Title Opinion—handled online with our verification team behind the scenes.
            </p>
          </div>

          {/* Search Bar */}
          <div className="mx-auto mt-8 max-w-3xl rounded-2xl border border-slate-200 bg-white p-2 shadow-lg shadow-[#3C2EB3]/5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search Sholinganallur, Velachery, Survey 309/1B, TSLR-9921..."
                  className="h-10 border-0 bg-transparent pl-10 text-sm shadow-none focus-visible:ring-0"
                />
              </div>
              <div className="flex items-center gap-2 px-1">
                <Button
                  type="button"
                  className="h-10 rounded-xl bg-[#3C2EB3] px-6 text-sm font-medium text-white hover:bg-[#2D218D]"
                >
                  Search Lands
                </Button>
              </div>
            </div>
          </div>

          {/* Quick Chennai Taluk Chips */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {CHENNAI_TALUKS.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDistrictFilter(d)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  districtFilter === d
                    ? 'bg-[#3C2EB3] text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:border-[#3C2EB3]/40 hover:text-[#3C2EB3]'
                }`}
              >
                {d === 'All' ? 'All Chennai' : d}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Property / Land Grid */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-[#24195D] sm:text-2xl">
              Recommended Verified Lands
            </h2>
            <p className="text-sm text-slate-500">
              {filtered.length} parcels •{' '}
              {storage === 'mongodb' ? 'Synced with MongoDB Atlas' : 'Local Seed Store'}
            </p>
          </div>

          <Tabs value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
            <TabsList className="bg-[#F2EEFF]">
              <TabsTrigger value="all">All ({cases.length})</TabsTrigger>
              <TabsTrigger value="marketplace">
                Verified Listings ({cases.filter((c) => c.sourceType === 'marketplace').length})
              </TabsTrigger>
              <TabsTrigger value="external_request">
                Buyer Requests ({cases.filter((c) => c.sourceType === 'external_request').length})
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Skeleton className="h-96 rounded-2xl" />
            <Skeleton className="h-96 rounded-2xl" />
            <Skeleton className="h-96 rounded-2xl" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
            No matching Tamil Nadu land parcels found. Try clearing your search filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => {
              const verifiedCount = item.checklist.filter((c) => c.status === 'verified').length;
              const flaggedItems = item.checklist.filter((c) => c.status === 'flagged').length;
              const pct = Math.round((verifiedCount / Math.max(1, item.checklist.length)) * 100);
              const imgUrl = getPlotImageUrl(item.caseCode, item.district);

              return (
                <div
                  key={item.id}
                  className="group overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
                >
                  {/* Real Aerial Plot Photo */}
                  <div className="relative h-48 w-full overflow-hidden bg-slate-100">
                    <img
                      src={imgUrl}
                      alt={item.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/15" />

                    {/* Top Badges */}
                    <div className="absolute left-3.5 top-3.5 flex items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold backdrop-blur-md ${
                          item.trustScore >= 80
                            ? 'bg-emerald-600/90 text-white'
                            : item.trustScore >= 55
                            ? 'bg-amber-500/90 text-white'
                            : 'bg-rose-600/90 text-white'
                        }`}
                      >
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Trust {item.trustScore}/100
                      </span>
                    </div>

                    <div className="absolute right-3.5 top-3.5">
                      <Badge className="bg-white/95 text-[#24195D] hover:bg-white shadow-xs">
                        {item.classification}
                      </Badge>
                    </div>

                    {/* Bottom Price Overlay */}
                    <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-end justify-between text-white">
                      <div>
                        <p className="text-xl font-bold tracking-tight tabular-nums">
                          {formatINR(item.askingPriceInr)}
                        </p>
                        <p className="text-xs text-white/85">
                          Guideline: {formatINR(item.guidelineValueInr)}
                        </p>
                      </div>
                      <span className="rounded-lg bg-black/50 px-2.5 py-1 text-xs font-medium backdrop-blur-sm tabular-nums">
                        {item.areaSqFt.toLocaleString('en-IN')} sq.ft ({item.areaCents} cents)
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-5 space-y-4">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-medium text-[#3C2EB3]">
                          {item.caseCode} • {item.sro}
                        </span>
                        {item.sourceType === 'external_request' && (
                          <Badge variant="outline" className="text-[10px]">
                            Buyer Submitted
                          </Badge>
                        )}
                      </div>
                      <h3 className="mt-1 text-lg font-bold text-[#1F1F1F]">{item.title}</h3>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                        <MapPin className="h-3.5 w-3.5 text-[#3C2EB3]" />
                        {item.village} Village, {item.taluk} Taluk, {item.district}
                      </p>
                    </div>

                    {/* Official TN Land Reference Strip */}
                    <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#F8F6FF] p-3 text-xs">
                      <div>
                        <span className="block text-[10px] uppercase tracking-wider text-slate-500">
                          Survey No.
                        </span>
                        <span className="font-mono font-semibold text-[#24195D]">
                          {item.surveyNo}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] uppercase tracking-wider text-slate-500">
                          Patta No.
                        </span>
                        <span className="font-mono font-semibold text-[#24195D]">
                          #{item.pattaNo || 'Pending'}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] uppercase tracking-wider text-slate-500">
                          Chitta Ref
                        </span>
                        <span className="font-mono font-medium text-slate-700 truncate block">
                          {item.chittaRef || 'Queued'}
                        </span>
                      </div>
                    </div>

                    {/* Pre-Reg Progress */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-700">
                          Pre-Reg Verification: {verifiedCount}/{item.checklist.length} docs
                        </span>
                        {flaggedItems > 0 ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-rose-600">
                            <AlertTriangle className="h-3.5 w-3.5" />
                            {flaggedItems} EC/Patta Flag
                          </span>
                        ) : item.currentStage === 'REGISTRATION_READY' ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            SRO Ready
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-slate-500">
                            <Clock className="h-3.5 w-3.5" />
                            {item.slaEta}
                          </span>
                        )}
                      </div>
                      <Progress value={pct} className="h-1.5" />
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                      <span className="text-xs text-slate-500 truncate max-w-[55%]">
                        Ops: {item.assignedVerifier}
                      </span>
                      <Button
                        size="sm"
                        className="rounded-lg bg-[#3C2EB3] hover:bg-[#2D218D] text-white"
                        nativeButton={false}
                        render={<Link href={`/cases/${item.id}`} />}
                      >
                        Inspect &amp; Track
                        <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Landly-Style Bottom CTA Banner */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-gradient-to-r from-[#24195D] to-[#3C2EB3] p-8 text-white sm:p-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl space-y-2">
              <h2 className="text-2xl font-bold tracking-tight">
                Found a plot through a local broker? Verify it first.
              </h2>
              <p className="text-sm text-white/80">
                Upload your Patta, Chitta, or 30-Year EC for instant AI risk scanning—or submit
                the Survey Number for our on-ground Tamil Nadu verification team.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button
                variant="secondary"
                className="rounded-lg bg-white text-[#24195D] hover:bg-[#F2EEFF]"
                nativeButton={false}
                render={<Link href="/analyzer" />}
              >
                <FileSearch className="mr-1.5 h-4 w-4" />
                Run AI Doc Scan
              </Button>
              <SubmitPlotDialog onCreated={loadCases} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
