import type { Service } from '@prisma/client';
import type { HealthCheckResult } from './health-check';
import { STATUS_LABEL } from './labels';
import { sendAlertEmail } from './mailer';

/** Prévient par e-mail d'un changement de statut. Un échec d'envoi n'interrompt pas la surveillance. */
export async function notifyStatusChange(service: Service, result: HealthCheckResult) {
  const recovered = result.status === 'ONLINE';
  const label = recovered ? 'Rétabli' : STATUS_LABEL[result.status];
  const appUrl = process.env.APP_URL?.replace(/\/+$/, '');

  const lines = [
    `Service : ${service.name}`,
    `Statut : ${STATUS_LABEL[result.status]} (avant : ${STATUS_LABEL[service.status]})`,
    `Adresse vérifiée : ${service.healthUrl}`,
    `Temps de réponse : ${result.responseMs} ms`,
    result.errorMessage ? `Erreur : ${result.errorMessage}` : null,
    `Date (UTC) : ${new Date().toISOString().slice(0, 19).replace('T', ' ')}`,
    appUrl ? `\nDétail : ${appUrl}/services/${service.id}` : null,
  ];

  try {
    await sendAlertEmail(`[BBS Monitor] ${label} : ${service.name}`, lines.filter(Boolean).join('\n'));
  } catch (err) {
    console.error(`E-mail d'alerte non envoyé (${service.slug}) :`, err instanceof Error ? err.message : err);
  }
}
