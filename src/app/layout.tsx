import type { Metadata } from 'next';
import { fontSans, fontMono } from '@/styles/fonts';
import { Header } from '@/components/common/header';
import { Footer } from '@/components/common/footer';
// SEO-002: absolute base for canonical/OG URLs. The canonical deployment is
// the Vercel demo linked from the README; NEXT_PUBLIC_SITE_URL overrides it
// for previews/self-hosting so links never silently point at the wrong host.
import { SITE_URL } from '@/lib/constants';
import '@/app/globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // Per-route pages override this via their own `metadata`/`generateMetadata`
  // (SEO-002: every route carries its own title/description/canonical).
  title: {
    default: 'SpaceX Launch Tracker',
    template: '%s | SpaceX Launch Tracker',
  },
  description:
    'Track upcoming SpaceX missions, follow a T-minus countdown to the next published launch, and browse the flight manifest by outcome.',
  keywords: ['SpaceX', 'launch schedule', 'flight manifest', 'countdown', 'rocket launch'],
  robots: { index: true, follow: true },
  openGraph: {
    type: 'website',
    siteName: 'SpaceX Launch Tracker',
    title: 'SpaceX Launch Tracker',
    description:
      'Track upcoming SpaceX missions, follow a T-minus countdown to the next published launch, and browse the flight manifest by outcome.',
  },
  twitter: {
    card: 'summary',
    title: 'SpaceX Launch Tracker',
    description:
      'Track upcoming SpaceX missions, follow a T-minus countdown to the next published launch, and browse the flight manifest by outcome.',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${fontSans.variable} ${fontMono.variable} dark`}>
      <body className="flex min-h-screen flex-col bg-graphite-950 font-sans text-graphite-50 antialiased selection:bg-plume-500 selection:text-black">
        {/* Keyboard users skip the header nav instead of tabbing through it on
            every route; the target is focusable so focus actually moves. */}
        <a
          href="#main"
          className="sr-only rounded-md bg-plume-400 px-4 py-3 font-mono text-xs font-bold uppercase tracking-widest text-graphite-950 focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]"
        >
          Skip to mission content
        </a>
        <Header />
        <main id="main" tabIndex={-1} className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}