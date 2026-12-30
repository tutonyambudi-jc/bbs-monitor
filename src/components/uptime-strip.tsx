import type { ServiceStatus } from '@prisma/client';
import { format } from 'date-fns';
import { STATUS_LABEL } from '@/lib/labels';
import { cn } from '@/lib/utils';

export type Check = { id: string; status: ServiceStatus; responseMs: number; checkedAt: Date };

const color: Record<ServiceStatus, string> = {
  ONLINE: 'bg-emerald-500 h-4',
  DEGRADED: 'bg-amber-500 h-6',
  OFFLINE: 'bg-red-600 h-7',
  UNKNOWN: 'bg-slate-300 h-4',
};

/** `checks` : du plus récent au plus ancien. Affiché de gauche (ancien) à droite (récent). */
export function UptimeStrip({ checks }: { checks: Check[] }) {
  if (checks.length === 0) {
    return <p className="text-xs text-muted-foreground">Aucune vérification pour le moment</p>;
  }
  const online = checks.filter((c) => c.status === 'ONLINE').length;
  const pct = Math.floor((online / checks.length) * 100);

  return (
    <div>
      <div
        className="flex h-7 items-end gap-px"
        role="img"
        aria-label={`${pct} % en ligne sur les ${checks.length} dernières vérifications`}
      >
        {[...checks].reverse().map((c) => (
          <span
            key={c.id}
            title={`${format(c.checkedAt, 'dd/MM HH:mm')} · ${STATUS_LABEL[c.status]} · ${c.responseMs} ms`}
            className={cn('max-w-2 flex-1 rounded-sm', color[c.status])}
          />
        ))}
      </div>
      <p className="mt-1.5 text-xs text-muted-foreground">
        {pct} % en ligne sur les {checks.length} dernières vérifications
      </p>
    </div>
  );
}
