'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { Plus, Pencil, Trash2, RefreshCw, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { StatusBadge } from '@/components/status-badge';
import { ServiceFormDialog } from './service-form-dialog';
import { deleteService, checkServiceNow } from '@/lib/actions/services';
import { STATUS_RANK } from '@/lib/labels';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import type { Service } from '@prisma/client';

type ServiceRow = Service & {
  _count: { healthChecks: number; alerts: number };
};

export function ServicesPanel({ services }: { services: ServiceRow[] }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [query, setQuery] = useState('');
  const [checking, setChecking] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const q = query.trim().toLowerCase();
  const visible = services
    .filter((s) => !q || `${s.name} ${s.healthUrl}`.toLowerCase().includes(q))
    .sort((a, b) => STATUS_RANK[a.status] - STATUS_RANK[b.status]);

  function openForm(s: Service | null) {
    setEditing(s);
    setFormKey((k) => k + 1); // réinitialise le formulaire avec le bon service
    setDialogOpen(true);
  }

  function runCheck(id: string) {
    setChecking(id);
    startTransition(async () => {
      try {
        await checkServiceNow(id);
        toast.success('Vérification terminée');
      } catch (e) {
        toast.error(e instanceof Error ? e.message : 'Erreur');
      } finally {
        setChecking(null);
      }
    });
  }

  function remove(s: Service) {
    if (!confirm(`Supprimer « ${s.name} » et tout son historique de vérifications ?`)) return;
    startTransition(async () => {
      try {
        await deleteService(s.id);
        toast.success('Service supprimé');
      } catch (e) {
        toast.error(e instanceof Error ? e.message : 'Erreur');
      }
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <div className="relative max-w-sm flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input type="search" aria-label="Rechercher un service" placeholder="Rechercher un service" value={query} onChange={(e) => setQuery(e.target.value)} className="h-9 bg-card pl-8" />
        </div>
        <Button onClick={() => openForm(null)} size="lg" className="ml-auto">
          <Plus className="size-4" aria-hidden />
          Ajouter
        </Button>
      </div>

      {visible.length === 0 ? (
        <p className="rounded-xl bg-card p-10 text-center text-muted-foreground ring-1 ring-foreground/10">
          {services.length === 0 ? 'Aucun service. Ajoutez le premier pour lancer la surveillance.' : 'Aucun service ne correspond à la recherche.'}
        </p>
      ) : (
        <ul className="divide-y rounded-xl bg-card ring-1 ring-foreground/10">
          {visible.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 p-4">
              <div className="min-w-0 flex-1 basis-60">
                <div className="flex flex-wrap items-center gap-2">
                  <Link href={`/services/${s.id}`} className="font-medium hover:underline">{s.name}</Link>
                  <StatusBadge status={s.status} />
                  {!s.isEnabled && <span className="rounded-full bg-slate-100 px-2 text-xs text-slate-600">En pause</span>}
                </div>
                <p className="truncate text-xs text-muted-foreground">{s.healthUrl}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {s.lastResponseMs != null ? `${s.lastResponseMs} ms` : 'Jamais vérifié'}
                  {s.lastCheckedAt && ` · ${formatDistanceToNow(s.lastCheckedAt, { addSuffix: true, locale: fr })}`}
                  {s._count.alerts > 0 && <span className="font-medium text-red-700"> · {s._count.alerts} alerte{s._count.alerts > 1 ? 's' : ''}</span>}
                </p>
              </div>
              <div className="flex gap-1">
                <Button variant="outline" size="sm" onClick={() => runCheck(s.id)} disabled={pending}>
                  <RefreshCw className={cn('size-4', checking === s.id && 'animate-spin')} aria-hidden />
                  Vérifier
                </Button>
                <Button variant="ghost" size="icon-sm" onClick={() => openForm(s)} aria-label={`Modifier ${s.name}`} title="Modifier">
                  <Pencil className="size-4" aria-hidden />
                </Button>
                <Button variant="ghost" size="icon-sm" onClick={() => remove(s)} disabled={pending} aria-label={`Supprimer ${s.name}`} title="Supprimer" className="text-red-700 hover:bg-red-50 hover:text-red-800">
                  <Trash2 className="size-4" aria-hidden />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <ServiceFormDialog key={formKey} open={dialogOpen} onOpenChange={setDialogOpen} service={editing} />
    </div>
  );
}
