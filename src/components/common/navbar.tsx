import Link from 'next/link';

export const Navbar = () => {
  return (
    <nav className="flex items-center space-x-6 font-mono text-xs uppercase tracking-widest text-slate-300">
      <Link
        href="/"
        className="transition-colors duration-200 hover:text-white hover:underline underline-offset-8"
      >
        Countdown
      </Link>
      <Link
        href="/launches"
        className="transition-colors duration-200 hover:text-white hover:underline underline-offset-8"
      >
        Manifest
      </Link>
      <a
        href="https://www.spacex.com"
        target="_blank"
        rel="noopener noreferrer"
        className="transition-colors duration-200 hover:text-white"
      >
        SpaceX.com ↗
      </a>
    </nav>
  );
};