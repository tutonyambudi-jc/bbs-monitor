'use client';

import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ROLE_LABEL } from '@/lib/labels';
import type { SessionUser } from '@/lib/auth-session';

export function AppHeader({ user }: { user: SessionUser }) {
  const router = useRouter();

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  return (
    <header className="flex h-14 items-center justify-between gap-3 border-b bg-card px-4 md:justify-end md:px-6">
      <p className="font-semibold md:hidden">
        BBS <span className="text-primary">Monitor</span>
      </p>
      <div className="flex min-w-0 items-center gap-3">
        <div className="hidden min-w-0 text-right text-sm leading-tight sm:block">
          <p className="truncate font-medium">{user.fullName}</p>
          <p className="text-xs text-muted-foreground">{ROLE_LABEL[user.role]}</p>
        </div>
        <Button variant="outline" size="sm" onClick={logout}>
          <LogOut className="size-4" aria-hidden />
          Déconnexion
        </Button>
      </div>
    </header>
  );
}
