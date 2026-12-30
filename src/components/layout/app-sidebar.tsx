'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Activity, Bell, LayoutDashboard, Server } from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '/', label: 'Accueil', icon: LayoutDashboard },
  { href: '/services', label: 'Services', icon: Server },
  { href: '/alerts', label: 'Alertes', icon: Bell },
  { href: '/metrics', label: 'Métriques', icon: Activity },
];

/** Barre latérale sur grand écran, barre d'onglets en bas sur mobile. */
export function AppSidebar({ openAlerts }: { openAlerts: number }) {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-x-0 bottom-0 z-40 bg-[#0f172a] pb-[env(safe-area-inset-bottom)] text-white md:sticky md:inset-auto md:top-0 md:flex md:h-screen md:w-56 md:shrink-0 md:flex-col md:pb-0">
      <p className="hidden border-b border-white/10 px-5 py-4 text-lg font-semibold md:block">
        BBS <span className="text-blue-400">Monitor</span>
      </p>
      <nav aria-label="Navigation principale" className="flex md:flex-col md:gap-1 md:p-3">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
          const count = href === '/alerts' ? openAlerts : 0;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'relative flex flex-1 flex-col items-center gap-1 py-2 text-xs transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-400 md:flex-none md:flex-row md:gap-2.5 md:rounded-lg md:px-3 md:py-2 md:text-sm',
                active ? 'bg-[#2563eb] text-white' : 'text-slate-300 hover:bg-white/10 hover:text-white'
              )}
            >
              <Icon className="size-4" aria-hidden />
              {label}
              {count > 0 && (
                <span className="absolute right-[18%] top-1 rounded-full bg-red-600 px-1.5 text-[10px] font-semibold leading-4 text-white md:static md:ml-auto">
                  {count}
                  <span className="sr-only"> ouvertes</span>
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
