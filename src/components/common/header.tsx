import Link from 'next/link';
import { Navbar } from '@/components/common/navbar';

export const Header = () => {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-graphite-800/80 bg-graphite-950/90 backdrop-blur-xl">
      <div className="container mx-auto flex min-h-16 max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3 group">
          {/* The monogram is decoration: hiding it keeps the link's accessible
              name equal to its visible wordmark (WCAG 2.5.3). */}
          <div
            aria-hidden="true"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-graphite-700 bg-graphite-900 transition-colors group-hover:border-graphite-500"
          >
            <span className="font-mono text-xs font-black text-white">X</span>
          </div>
          <div className="flex flex-col">
            <span className="font-mono text-sm font-bold tracking-wider text-white group-hover:text-graphite-100">
              SPACEX TRACKER
            </span>
            <span className="text-[10px] font-mono tracking-widest text-graphite-400 uppercase">
              Launch Schedule
            </span>
          </div>
        </Link>

        <Navbar />

        {/* UI-001: the old hard-coded "NETWORK ONLINE" badge claimed live
            connectivity no code ever checked — removed rather than faked. */}
      </div>
    </header>
  );
};