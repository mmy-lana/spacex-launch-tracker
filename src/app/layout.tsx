import type { Metadata } from 'next';
import { fontSans, fontMono } from '@/styles/fonts';
import { Header } from '@/components/common/header';
import { Footer } from '@/components/common/footer';
import '@/app/globals.css';

export const metadata: Metadata = {
  title: 'SpaceX Launch Tracker & Countdown',
  description: 'Real-time telemetry, flight manifest, and T-Minus countdown for SpaceX orbital rocket launches.',
  keywords: ['SpaceX', 'Rocket Launch', 'Starship', 'Falcon 9', 'Falcon Heavy', 'Countdown'],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${fontSans.variable} ${fontMono.variable} dark`}>
      <body className="flex min-h-screen flex-col bg-slate-950 font-sans text-slate-100 antialiased selection:bg-cyan-500 selection:text-black">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}