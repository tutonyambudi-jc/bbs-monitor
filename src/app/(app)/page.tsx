import { getDashboardOverview } from '@/lib/actions/services';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatusBadge } from '@/components/status-badge';
import { UptimeStrip } from '@/components/uptime-strip';
import { PageHeader } from '@/components/page-header';
import { AutoRefresh } from '@/components/dashboard/auto-refresh';
import { STATUS_RANK } from '@/lib/labels';
import { cn } from '@/lib/utils';
import { format, formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { AlertTriangle, CheckCircle2, ChevronRight, CircleHelp, XCircle } from 'lucide-react';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

function summary(total: number, offline: number, degraded: number, unknown: number) {
  if (total === 0) return { title: 'Aucun service surveillé', icon: CircleHelp, tone: 'border-slate-300 bg-slate-50 text-slate-800' };
  if (offline > 0)
    return { title: `${offline} service${offline > 1 ? 's' : ''} hors ligne`, icon: XCircle, tone: 'border-red-300 bg-red-50 text-red-900' };
  if (degraded > 0)
    return { title: `${degraded} service${degraded > 1 ? 's' : ''} dégradé${degraded > 1 ? 's' : ''}`, icon: AlertTriangle, tone: 'border-amber-300 bg-amber-50 text-amber-950' };
  if (unknown > 0)
    return { title: `${unknown} service${unknown > 1 ? 's' : ''} pas encore vérifié${unknown > 1 ? 's' : ''}`, icon: CircleHelp, tone: 'border-slate-300 bg-slate-50 text-slate-800' };
  return { title: 'Tous les services sont en ligne', icon: CheckCircle2, tone: 'border-emerald-300 bg-emerald-50 text-emerald-900' };
}

export default async function DashboardPage() {
  const { services, stats, latestMetric, recentChecks } = await getDashboardOverview();
  const sorted = [...services].sort((a, b) => STATUS_RANK[a.status] - STATUS_RANK[b.status]);
  const unknown = services.filter((s) => s.status === 'UNKNOWN').length;
  const state = summary(stats.total, stats.offline, stats.degraded, unknown);
  const Icon = state.icon;
  const lastCheck = recentChecks[0]?.checkedAt;

  return (
    <div className="space-y-6">
      <PageHeader title="Vue d'ensemble" description="Écosystème BBS : ERP, Travelia, Echo Challenge">
        <AutoRefresh />
      </PageHeader>

      <div role="status" className={cn('flex flex-wrap items-center gap-3 rounded-xl border p-4', state.tone)}>
        <Icon className="size-7 shrink-0" aria-hidden />
        <div className="min-w-0 flex-1">
          <p className="text-lg font-semibold">{state.title}</p>
          <p className="text-sm opacity-80">
            {stats.online} sur {stats.total} en ligne
            {lastCheck && ` · dernière vérification ${formatDistanceToNow(lastCheck, { addSuffix: true, locale: fr })}`}
          </p>
        </div>
        {stats.openAlerts > 0 && (
          <Link href="/alerts" className="inline-flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-sm font-medium text-slate-900 shadow-sm ring-1 ring-black/10 hover:bg-slate-50">
            {stats.openAlerts} alerte{stats.openAlerts > 1 ? 's' : ''} ouverte{stats.openAlerts > 1 ? 's' : ''}
            <ChevronRight className="size-4" aria-hidden />
          </Link>
        )}
      </div>

      <section aria-labelledby="services-title">
        <h2 id="services-title" className="mb-3 text-base font-semibold">Services</h2>
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {sorted.map((s) => (
            <li key={s.id}>
              <Link href={`/services/${s.id}`} className="block h-full rounded-xl bg-card p-4 ring-1 ring-foreground/10 transition hover:shadow-md hover:ring-primary/40">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-medium">{s.name}</p>
                  <StatusBadge status={s.status} />
                </div>
                <p className="mb-3 mt-2 text-2xl font-semibold tabular-nums">
                  {s.lastResponseMs ?? '—'}
                  <span className="ml-1 text-sm font-normal text-muted-foreground">ms</span>
                </p>
                <UptimeStrip checks={s.healthChecks} />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Activité récente</CardTitle></CardHeader>
          <CardContent>
            {recentChecks.length === 0 ? (
              <p className="text-muted-foreground">Aucune vérification enregistrée.</p>
            ) : (
              <ul className="divide-y">
                {recentChecks.map((c) => (
                  <li key={c.id} className="flex items-center gap-3 py-2">
                    <time className="w-12 shrink-0 text-xs tabular-nums text-muted-foreground">{format(c.checkedAt, 'HH:mm')}</time>
                    <span className="min-w-0 flex-1 truncate">{c.service.name}</span>
                    <span className="hidden text-xs tabular-nums text-muted-foreground sm:inline">{c.responseMs} ms</span>
                    <StatusBadge status={c.status} />
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="self-start">
          <CardHeader><CardTitle>Serveur</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {latestMetric ? (
              <>
                {[
                  { label: 'Processeur', value: latestMetric.cpuPercent },
                  { label: 'Mémoire', value: latestMetric.memoryPercent },
                ].map((m) => (
                  <div key={m.label}>
                    <div className="mb-1 flex justify-between">
                      <span className="text-muted-foreground">{m.label}</span>
                      <span className="font-semibold tabular-nums">{Math.round(m.value)} %</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200">
                      <div className="h-2 rounded-full bg-primary" style={{ width: `${Math.min(100, m.value)}%` }} />
                    </div>
                  </div>
                ))}
                <p className="truncate text-xs text-muted-foreground">{latestMetric.hostname}</p>
                <Link href="/metrics" className="text-sm font-medium text-primary hover:underline">Voir l&apos;historique</Link>
              </>
            ) : (
              <p className="text-muted-foreground">Aucune mesure enregistrée.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
