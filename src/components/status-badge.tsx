import type { ServiceStatus } from '@prisma/client';
import { AlertTriangle, CheckCircle2, CircleHelp, XCircle } from 'lucide-react';
import { STATUS_LABEL } from '@/lib/labels';
import { cn } from '@/lib/utils';

// Icône + libellé : le statut reste lisible sans la couleur.
const config = {
  ONLINE: { icon: CheckCircle2, className: 'bg-emerald-50 text-emerald-800 ring-emerald-600/25' },
  OFFLINE: { icon: XCircle, className: 'bg-red-50 text-red-800 ring-red-600/25' },
  DEGRADED: { icon: AlertTriangle, className: 'bg-amber-50 text-amber-900 ring-amber-600/30' },
  UNKNOWN: { icon: CircleHelp, className: 'bg-slate-100 text-slate-700 ring-slate-500/25' },
} as const;

export function StatusBadge({ status, className }: { status: ServiceStatus; className?: string }) {
  const { icon: Icon, className: tone } = config[status];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset',
        tone,
        className
      )}
    >
      <Icon className="size-3.5" aria-hidden />
      {STATUS_LABEL[status]}
    </span>
  );
}
