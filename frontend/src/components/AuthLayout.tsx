import { ReactNode } from 'react';
import { Sparkles, Ticket } from 'lucide-react';

interface AuthLayoutProps {
  badge: string;
  title: string;
  subtitle: string;
  children: ReactNode;
}

const HIGHLIGHTS = ['Concerts', 'Conferences', 'Sports', 'Theatre'];

export function AuthLayout({ badge, title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-[#09090B] vibora-glow flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        {/* Left showcase panel (desktop) */}
        <div className="hidden lg:flex flex-col justify-between rounded-3xl border border-white/10 bg-[#120F16]/80 p-10 min-h-[520px] relative overflow-hidden">
          <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-rose-600/25 blur-3xl" />

          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-pink-600 shadow-lg shadow-rose-600/30">
              <Ticket className="h-5 w-5 text-white" />
            </span>
            <span className="text-xl font-bold tracking-tight text-white">Vibora</span>
          </div>

          <div className="my-auto">
            <p className="text-xs font-semibold uppercase tracking-widest text-rose-400 mb-3">
              Event Discovery &amp; Ticketing
            </p>
            <h1 className="text-4xl font-bold leading-tight text-white">
              Your Next Experience Awaits
            </h1>
            <p className="mt-4 text-zinc-400 leading-relaxed">
              Discover curated live events, book seats in seconds, and manage all your passes in one sleek space.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {HIGHLIGHTS.map((item) => (
              <span
                key={item}
                className="rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-zinc-300"
              >
                {item}
              </span>
            ))}
          </div>
        </div>

        {/* Right glass form card */}
        <div className="w-full max-w-md mx-auto rounded-3xl border border-white/10 bg-[#141118]/90 backdrop-blur-xl p-7 sm:p-9 shadow-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1 text-xs font-medium text-zinc-200 mb-5">
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-gradient-to-r from-rose-500 to-pink-600">
              <Sparkles className="h-2.5 w-2.5 text-white" />
            </span>
            {badge}
          </div>

          <h2 className="text-2xl font-bold text-white">{title}</h2>
          <p className="mt-1.5 text-sm text-zinc-400">{subtitle}</p>

          <div className="mt-6">{children}</div>
        </div>
      </div>
    </div>
  );
}
