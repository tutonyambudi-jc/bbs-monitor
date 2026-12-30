import { PageHeader } from '@/components/page-header';
import { listServices } from '@/lib/actions/services';
import { ServicesPanel } from '@/components/services/services-panel';

export const dynamic = 'force-dynamic';

export default async function ServicesPage() {
  const services = await listServices();
  return (
    <div className="space-y-6">
      <PageHeader title="Services" description="Ajoutez, modifiez et vérifiez les services surveillés." />
      <ServicesPanel services={services} />
    </div>
  );
}
