import { PageHeader } from '@/components/page-header';
import { listAlerts } from '@/lib/actions/alerts';
import { AlertsPanel } from '@/components/alerts/alerts-panel';

export const dynamic = 'force-dynamic';

export default async function AlertsPage() {
  const alerts = await listAlerts();
  return (
    <div className="space-y-6">
      <PageHeader title="Alertes" description="Acquittez une alerte pour signaler qu'elle est prise en charge." />
      <AlertsPanel alerts={alerts} />
    </div>
  );
}
