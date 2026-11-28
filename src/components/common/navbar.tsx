import Link from 'next/link';

export const Navbar = () => {
  return (
    <nav className="flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-1 font-mono text-xs uppercase tracking-widest text-graphite-200 sm:w-auto sm:justify-start sm:gap-x-6">
      <Link
        href="/"
        className="flex min-h-6 items-center py-1.5 transition-colors duration-200 hover:text-white hover:underline underline-offset-8"
      >
        Countdown
      </Link>
      <Link
        href="/launches"
        className="flex min-h-6 items-center py-1.5 transition-colors duration-200 hover:text-white hover:underline underline-offset-8"
      >
        Manifest
      </Link>
      <a
        href="https://www.spacex.com"
        target="_blank"
        rel="noopener noreferrer"
        className="flex min-h-6 items-center py-1.5 transition-colors duration-200 hover:text-white"
      >
        SpaceX.com ↗
      </a>
    </nav>
  );
};