import { SOCIAL_LINKS } from '@/lib/constants';

export const Footer = () => {
  return (
    <footer className="w-full border-t border-graphite-900 bg-graphite-950 py-10 text-graphite-300">
      <div className="container mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 md:flex-row sm:px-6 lg:px-8">
        <div className="flex flex-col items-center md:items-start space-y-1">
          <span className="font-mono text-xs font-bold text-graphite-100 uppercase tracking-widest">
            SpaceX Launch Tracker
          </span>
          <p className="text-xs text-graphite-400">
            Launch schedule data from the public SpaceX REST v4 API, revalidated hourly.
            An independent demo — not affiliated with SpaceX.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-6 font-mono text-xs text-graphite-300">
          <a
            href={SOCIAL_LINKS.X_TWITTER}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-6 items-center py-1.5 hover:text-white transition-colors"
          >
            X / Twitter
          </a>
          <a
            href={SOCIAL_LINKS.YOUTUBE}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-6 items-center py-1.5 hover:text-white transition-colors"
          >
            YouTube
          </a>
          <a
            href={SOCIAL_LINKS.API_DOCS}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-6 items-center py-1.5 hover:text-white transition-colors"
          >
            API Docs
          </a>
        </div>
      </div>
    </footer>
  );
};