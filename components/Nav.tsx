'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/',          label: 'Dashboard' },
  { href: '/holdings',  label: 'Holdings'  },
];

export default function Nav() {
  const pathname = usePathname();
  return (
    <nav className="bg-slate-900 text-white px-6 py-3 flex items-center gap-6 shadow-md">
      <span className="font-bold text-lg tracking-tight text-emerald-400">
        Portfolio Tracker
      </span>
      <div className="flex gap-1">
        {links.map(({ href, label }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
