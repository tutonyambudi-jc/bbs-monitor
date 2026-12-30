'use client';

import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { createService, updateService } from '@/lib/actions/services';
import { toast } from 'sonner';
import type { Service, ServiceCategory } from '@prisma/client';

const CATEGORIES: { value: ServiceCategory; label: string }[] = [
  { value: 'ERP_BBS', label: 'ERP BBS' },
  { value: 'TRAVELIA_ERP', label: 'Travelia ERP' },
  { value: 'TRAVELIA_API', label: 'Travelia API' },
  { value: 'TRAVELIA_WEB', label: 'Travelia Web' },
  { value: 'ECHO_CHALLENGE', label: 'Echo Challenge' },
  { value: 'OTHER', label: 'Autre' },
];

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  service?: Service | null;
};

export function ServiceFormDialog({ open, onOpenChange, service }: Props) {
  const [pending, startTransition] = useTransition();
  const [form, setForm] = useState({
    name: service?.name ?? '',
    slug: service?.slug ?? '',
    description: service?.description ?? '',
    category: (service?.category ?? 'OTHER') as ServiceCategory,
    baseUrl: service?.baseUrl ?? '',
    healthUrl: service?.healthUrl ?? '',
    isEnabled: service?.isEnabled ?? true,
    degradedMs: service?.degradedMs ?? 2000,
  });

  const slugify = (v: string) =>
    v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  function submit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      try {
        const payload = {
          ...form,
          description: form.description || undefined,
          baseUrl: form.baseUrl || undefined,
        };
        if (service) {
          await updateService(service.id, payload);
          toast.success('Service mis à jour');
        } else {
          await createService(payload);
          toast.success('Service créé');
        }
        onOpenChange(false);
      } catch (e) {
        toast.error(e instanceof Error ? e.message : 'Erreur');
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{service ? 'Modifier le service' : 'Nouveau service'}</DialogTitle>
          <DialogDescription>Les champs marqués * sont obligatoires.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-4">
          <div className="grid gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="svc-name">Nom *</Label>
              <Input id="svc-name" required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value, slug: !service && f.slug === slugify(f.name) ? slugify(e.target.value) : f.slug }))} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="svc-slug">Identifiant *</Label>
              <Input id="svc-slug" required value={form.slug} onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))} disabled={!!service} />
              <p className="text-xs text-muted-foreground">Rempli automatiquement à partir du nom.</p>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="svc-category">Catégorie</Label>
              <select
                id="svc-category"
                className="h-8 w-full rounded-lg border border-input bg-card px-2 text-sm"
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value as ServiceCategory }))}
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="svc-health">Adresse de vérification *</Label>
              <Input id="svc-health" type="url" required value={form.healthUrl} onChange={(e) => setForm((f) => ({ ...f, healthUrl: e.target.value }))} placeholder="https://.../api/health" />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="svc-base">Adresse du service</Label>
              <Input id="svc-base" type="url" value={form.baseUrl} onChange={(e) => setForm((f) => ({ ...f, baseUrl: e.target.value }))} placeholder="https://..." />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="svc-degraded">Seuil de lenteur (ms)</Label>
              <Input id="svc-degraded" type="number" value={form.degradedMs} onChange={(e) => setForm((f) => ({ ...f, degradedMs: Number(e.target.value) }))} />
              <p className="text-xs text-muted-foreground">Au-delà de ce temps de réponse, le service est signalé « Dégradé ».</p>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" className="size-4 accent-[var(--primary)]" checked={form.isEnabled} onChange={(e) => setForm((f) => ({ ...f, isEnabled: e.target.checked }))} />
              Surveillance active
            </label>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
            <Button type="submit" disabled={pending}>{pending ? 'Enregistrement…' : service ? 'Enregistrer' : 'Créer'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
