import Link from 'next/link';
import { Navbar } from '@/components/common/navbar';
import { Badge } from '@/components/ui/badge';

export const Header = () => {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-xl">
      <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 group-hover:border-slate-500 transition-colors">
            <span className="font-mono text-xs font-black text-white">X</span>
          </div>
          <div className="flex flex-col">
            <span className="font-mono text-sm font-bold tracking-wider text-white group-hover:text-slate-200">
              SPACEX TRACKER
            </span>
            <span className="text-[10px] font-mono tracking-widest text-slate-500 uppercase">
              Orbital Telemetry
            </span>
          </div>
        </Link>

        <Navbar />

        <div className="hidden sm:flex items-center gap-2">
          <Badge variant="accent" pulse>
            NETWORK ONLINE
          </Badge>
        </div>
      </div>
    </header>
  );
};