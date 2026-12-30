import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import { UptimeStrip } from '@/components/uptime-strip';
import { notFound } from 'next/navigation';
import { getServiceDetail } from '@/lib/actions/services';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatusBadge } from '@/components/status-badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export const dynamic = 'force-dynamic';

export default async function ServiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const service = await getServiceDetail(id);
  if (!service) notFound();

  return (
    <div className="space-y-6">
      <Link href="/services" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" aria-hidden />
        Services
      </Link>
      <PageHeader title={service.name} description={service.healthUrl}>
        <StatusBadge status={service.status} className="text-sm" />
      </PageHeader>

      {service.status !== 'ONLINE' && service.lastError && (
        <p className="break-words rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-900">
          <strong>Dernière erreur :</strong> {service.lastError}
        </p>
      )}

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ['Temps de réponse', service.lastResponseMs != null ? `${service.lastResponseMs} ms` : '—'],
          ['Code HTTP', service.lastStatusCode ?? '—'],
          ['Seuil de lenteur', `${service.degradedMs} ms`],
          ['Dernière vérification', service.lastCheckedAt ? format(service.lastCheckedAt, 'dd/MM HH:mm') : '—'],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl bg-card p-4 ring-1 ring-foreground/10">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="mt-1 text-xl font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      <Card>
        <CardHeader><CardTitle>Disponibilité récente</CardTitle></CardHeader>
        <CardContent><UptimeStrip checks={service.healthChecks} /></CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Historique des vérifications</CardTitle></CardHeader>
        <CardContent>
          {service.healthChecks.length === 0 ? (
            <p className="text-muted-foreground">Aucune vérification pour le moment.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead className="text-right">Réponse</TableHead>
                  <TableHead className="hidden text-right sm:table-cell">Code</TableHead>
                  <TableHead className="hidden md:table-cell">Erreur</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="tabular-nums">
                {service.healthChecks.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell>{format(c.checkedAt, 'dd/MM HH:mm', { locale: fr })}</TableCell>
                    <TableCell><StatusBadge status={c.status} /></TableCell>
                    <TableCell className="text-right">{c.responseMs} ms</TableCell>
                    <TableCell className="hidden text-right sm:table-cell">{c.statusCode ?? '—'}</TableCell>
                    <TableCell title={c.errorMessage ?? undefined} className="hidden max-w-xs truncate text-muted-foreground md:table-cell">{c.errorMessage ?? '—'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
