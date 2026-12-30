import { PageHeader } from '@/components/page-header';
import { UsageChart } from '@/components/metrics/usage-chart';
import { prisma } from '@/lib/prisma';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export const dynamic = 'force-dynamic';

export default async function MetricsPage() {
  const metrics = await prisma.serverMetric.findMany({
    orderBy: { recordedAt: 'desc' },
    take: 100,
  });

  const latest = metrics[0];

  const points = [...metrics].reverse().map((m) => ({
    label: format(m.recordedAt, 'dd/MM HH:mm'),
    cpu: m.cpuPercent,
    memory: m.memoryPercent,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Métriques serveur"
        description={latest ? `${latest.hostname} · charge (1 min) : ${latest.loadAvg1?.toFixed(2) ?? '—'}` : undefined}
      />

      {!latest ? (
        <p className="rounded-xl bg-card p-10 text-center text-muted-foreground ring-1 ring-foreground/10">
          Aucune mesure enregistrée. Elles apparaissent après le premier passage de la tâche de vérification.
        </p>
      ) : (
        <>
          <Card>
            <CardHeader><CardTitle>Utilisation</CardTitle></CardHeader>
            <CardContent><UsageChart points={points} /></CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Dernières mesures</CardTitle></CardHeader>
            <CardContent>
              <div className="max-h-96 overflow-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead className="hidden sm:table-cell">Serveur</TableHead>
                      <TableHead className="text-right">Processeur</TableHead>
                      <TableHead className="text-right">Mémoire</TableHead>
                      <TableHead className="hidden text-right sm:table-cell">Charge 1 min</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="tabular-nums">
                    {metrics.map((m) => (
                      <TableRow key={m.id}>
                        <TableCell>{format(m.recordedAt, 'dd/MM HH:mm', { locale: fr })}</TableCell>
                        <TableCell className="hidden sm:table-cell">{m.hostname}</TableCell>
                        <TableCell className="text-right">{Math.round(m.cpuPercent)} %</TableCell>
                        <TableCell className="text-right">{Math.round(m.memoryPercent)} %</TableCell>
                        <TableCell className="hidden text-right sm:table-cell">{m.loadAvg1?.toFixed(2) ?? '—'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
