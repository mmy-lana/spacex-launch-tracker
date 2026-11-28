import type { Metadata } from 'next';

// SEO-002: `/launches` is a client component page, so its metadata is
// exported from this server segment layout. The `[flightNumber]` detail page
// overrides every field below via its own `generateMetadata`.
// The title carries its own template: once this segment resolves `title`,
// deeper segments (the detail page) take their template from here — a plain
// string title would strand them without the brand suffix.
export const metadata: Metadata = {
  title: {
    default: 'Flight Manifest',
    template: '%s | SpaceX Launch Tracker',
  },
  description:
    'Complete SpaceX orbital and suborbital mission history — searchable and filterable flight manifest with launch outcomes.',
  alternates: { canonical: '/launches' },
  openGraph: {
    title: 'Flight Manifest',
    description:
      'Complete SpaceX orbital and suborbital mission history — searchable and filterable flight manifest with launch outcomes.',
    url: '/launches',
  },
};

export default function LaunchesLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
