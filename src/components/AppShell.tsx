'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FileSearch, Calculator, BriefcaseBusiness, Compass } from 'lucide-react';
import { TooltipProvider } from '@/components/ui/tooltip';
import { SubmitPlotDialog } from '@/components/SubmitPlotDialog';

const NAV_LINKS = [
  { href: '/', label: 'Verified Lands', icon: Compass },
  { href: '/analyzer', label: 'AI Doc Analyzer', icon: FileSearch },
  { href: '/calculator', label: 'Duty Calculator', icon: Calculator },
  { href: '/ops', label: 'Ops Workbench', icon: BriefcaseBusiness },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <TooltipProvider>
      <div className="min-h-screen flex flex-col bg-[#FAFAFA] text-[#1F1F1F]">
        {/* Landly-style Clean Top Navbar */}
        <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#24195D] to-[#3C2EB3] text-white shadow-sm">
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3 10.5L12 3l9 7.5" />
                  <path d="M5 9.5V20h14V9.5" />
                  <path d="M9.5 20v-5.5h5V20" />
                </svg>
              </div>
              <div className="leading-tight">
                <span className="block text-lg font-extrabold tracking-tight text-[#24195D]">
                  PROPERTY<span className="text-[#3C2EB3]">24</span>
                </span>
                <span className="block text-[10px] font-medium uppercase tracking-wider text-slate-500">
                  Tamil Nadu Land Portal
                </span>
              </div>
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              {NAV_LINKS.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === '/'
                    ? pathname === '/' || pathname.startsWith('/cases/')
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                      active
                        ? 'bg-[#F2EEFF] text-[#3C2EB3]'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              <SubmitPlotDialog />
            </div>
          </div>

          {/* Mobile Nav */}
          <div className="flex md:hidden items-center justify-around border-t border-slate-100 bg-white px-2 py-1.5">
            {NAV_LINKS.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === '/'
                  ? pathname === '/' || pathname.startsWith('/cases/')
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium ${
                    active ? 'bg-[#F2EEFF] text-[#3C2EB3]' : 'text-slate-600'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label.split(' ')[0]}</span>
                </Link>
              );
            })}
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="border-t border-slate-200 bg-white py-8">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
            <div className="flex items-center gap-2">
              <span className="font-bold text-[#24195D]">PROPERTY24</span>
              <span>•</span>
              <span>End-to-End Tamil Nadu Land Pre-Registration &amp; Legal Verification</span>
            </div>
            <div>Tamil Nilam • TNREGINET • DTCP / CMDA • SRO Execution</div>
          </div>
        </footer>
      </div>
    </TooltipProvider>
  );
}
