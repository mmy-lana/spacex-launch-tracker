import { SOCIAL_LINKS } from '@/lib/constants';

export const Footer = () => {
  return (
    <footer className="w-full border-t border-slate-900 bg-slate-950 py-10 text-slate-400">
      <div className="container mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 md:flex-row sm:px-6 lg:px-8">
        <div className="flex flex-col items-center md:items-start space-y-1">
          <span className="font-mono text-xs font-bold text-slate-200 uppercase tracking-widest">
            SpaceX Launch Tracker & Telemetry System
          </span>
          <p className="text-xs text-slate-500">
            Powered by SpaceX REST V4 Public Data API. Built with Next.js & Tailwind CSS.
          </p>
        </div>

        <div className="flex items-center space-x-6 font-mono text-xs text-slate-400">
          <a
            href={SOCIAL_LINKS.X_TWITTER}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white transition-colors"
          >
            X / Twitter
          </a>
          <a
            href={SOCIAL_LINKS.YOUTUBE}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white transition-colors"
          >
            YouTube
          </a>
          <a
            href={SOCIAL_LINKS.API_DOCS}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white transition-colors"
          >
            API Docs
          </a>
        </div>
      </div>
    </footer>
  );
};