import type { Metadata } from 'next';
import { Suspense } from 'react';
import { DM_Sans, Geist_Mono } from 'next/font/google';
import './globals.css';
import { AppShell } from '@/components/AppShell';

const dmSans = DM_Sans({
  variable: '--font-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'PROPERTY24 — AI-Powered Tamil Nadu Land Pre-Registration Portal',
  description:
    'Discover verified Tamil Nadu land or submit any plot for end-to-end pre-registration: Patta, Chitta, FMB, 30-Year EC, Physical Survey & SRO Registration.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#FAFAFA] text-[#1F1F1F] font-sans">
        <Suspense fallback={<div className="p-6 text-sm text-slate-500">Loading PROPERTY24...</div>}>
          <AppShell>{children}</AppShell>
        </Suspense>
      </body>
    </html>
  );
}
