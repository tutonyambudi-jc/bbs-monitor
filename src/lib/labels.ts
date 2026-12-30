import type { AlertSeverity, AlertStatus, ServiceStatus, UserRole } from '@prisma/client';

export const STATUS_LABEL: Record<ServiceStatus, string> = {
  ONLINE: 'En ligne',
  DEGRADED: 'Dégradé',
  OFFLINE: 'Hors ligne',
  UNKNOWN: 'Inconnu',
};

/** Ordre d'affichage : ce qui demande une action d'abord. */
export const STATUS_RANK: Record<ServiceStatus, number> = {
  OFFLINE: 0,
  DEGRADED: 1,
  UNKNOWN: 2,
  ONLINE: 3,
};

export const SEVERITY_LABEL: Record<AlertSeverity, string> = {
  INFO: 'Info',
  WARNING: 'Avertissement',
  CRITICAL: 'Critique',
};

export const ALERT_STATUS_LABEL: Record<AlertStatus, string> = {
  OPEN: 'Ouverte',
  ACKNOWLEDGED: 'Acquittée',
  RESOLVED: 'Résolue',
};

export const ROLE_LABEL: Record<UserRole, string> = {
  SUPER_ADMIN: 'Super administrateur',
  ADMIN: 'Administrateur',
  VIEWER: 'Lecteur',
};
