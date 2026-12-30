'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { AlertTriangle, BellOff, Info, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { acknowledgeAlert, resolveAlert } from '@/lib/actions/alerts';
import { ALERT_STATUS_LABEL, SEVERITY_LABEL } from '@/lib/labels';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import type { Alert, AlertStatus } from '@prisma/client';

type AlertRow = Alert & {
  service: { id: string; name: string; slug: string } | null;
};

const severity = {
  INFO: { icon: Info, tone: 'bg-blue-50 text-blue-700' },
  WARNING: { icon: AlertTriangle, tone: 'bg-amber-50 text-amber-800' },
  CRITICAL: { icon: XCircle, tone: 'bg-red-50 text-red-700' },
} as const;

const FILTERS: { value: AlertStatus | 'ALL'; label: string }[] = [
  { value: 'OPEN', label: 'Ouvertes' },
  { value: 'ACKNOWLEDGED', label: 'Acquittées' },
  { value: 'RESOLVED', label: 'Résolues' },
  { value: 'ALL', label: 'Toutes' },
];

export function AlertsPanel({ alerts }: { alerts: AlertRow[] }) {
  const [filter, setFilter] = useState<AlertStatus | 'ALL'>('OPEN');
  const [pending, startTransition] = useTransition();
  const visible = alerts.filter((a) => filter === 'ALL' || a.status === filter);

  function act(id: string, action: 'ack' | 'resolve') {
    startTransition(async () => {
      try {
        if (action === 'ack') await acknowledgeAlert(id);
        else await resolveAlert(id);
        toast.success(action === 'ack' ? 'Alerte acquittée' : 'Alerte résolue');
      } catch (e) {
        toast.error(e instanceof Error ? e.message : 'Erreur');
      }
    });
  }

  return (
    <div className="space-y-4">
      <div role="group" aria-label="Filtrer les alertes" className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Button key={f.value} size="sm" variant={filter === f.value ? 'default' : 'outline'} aria-pressed={filter === f.value} onClick={() => setFilter(f.value)}>
            {f.label}
            <span className="tabular-nums opacity-75">
              {alerts.filter((a) => f.value === 'ALL' || a.status === f.value).length}
            </span>
          </Button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="rounded-xl bg-card p-10 text-center ring-1 ring-foreground/10">
          <BellOff className="mx-auto size-8 text-muted-foreground" aria-hidden />
          <p className="mt-2 font-medium">Aucune alerte ici</p>
        </div>
      ) : (
        <ul className="space-y-2">
          {visible.map((a) => {
            const { icon: Icon, tone } = severity[a.severity];
            return (
              <li key={a.id} className="flex flex-wrap items-start gap-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10">
                <span className={cn('rounded-lg p-2', tone)}>
                  <Icon className="size-5" aria-hidden />
                </span>
                <div className="min-w-0 flex-1 basis-52">
                  <p className="font-medium">{a.title}</p>
                  <p className="break-words text-sm text-muted-foreground">{a.message}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {SEVERITY_LABEL[a.severity]} · {ALERT_STATUS_LABEL[a.status]} · {format(a.createdAt, "d MMM yyyy 'à' HH:mm", { locale: fr })}
                    {a.service && (
                      <>
                        {' · '}
                        <Link href={`/services/${a.service.id}`} className="text-primary hover:underline">{a.service.name}</Link>
                      </>
                    )}
                  </p>
                </div>
                {a.status !== 'RESOLVED' && (
                  <div className="flex gap-2">
                    {a.status === 'OPEN' && (
                      <Button size="sm" variant="outline" disabled={pending} onClick={() => act(a.id, 'ack')}>Acquitter</Button>
                    )}
                    <Button size="sm" disabled={pending} onClick={() => act(a.id, 'resolve')}>Résoudre</Button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
