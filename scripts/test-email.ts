import { sendAlertEmail } from '../src/lib/mailer';

sendAlertEmail('[BBS Monitor] E-mail de test', 'La configuration des alertes par e-mail fonctionne.')
  .then((sent) => {
    console.log(sent ? 'E-mail de test envoyé.' : 'Envoi non configuré : renseignez SMTP_HOST, ALERT_EMAILS et SMTP_FROM ou SMTP_USER.');
    if (!sent) process.exitCode = 1;
  })
  .catch((err) => {
    console.error('Échec de l’envoi :', err instanceof Error ? err.message : err);
    process.exitCode = 1;
  });
