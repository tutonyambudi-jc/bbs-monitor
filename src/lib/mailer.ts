import nodemailer from 'nodemailer';

function config() {
  const host = process.env.SMTP_HOST?.trim();
  const to = (process.env.ALERT_EMAILS ?? '')
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean);
  const user = process.env.SMTP_USER?.trim();
  const from = process.env.SMTP_FROM?.trim() || user;
  if (!host || !from || to.length === 0) return null;

  const port = Number(process.env.SMTP_PORT || 587);
  return {
    to,
    from,
    transport: {
      host,
      port,
      secure: port === 465, // sinon STARTTLS si le serveur le propose
      auth: user ? { user, pass: process.env.SMTP_PASS ?? '' } : undefined,
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
    },
  };
}

/**
 * Envoie un e-mail aux destinataires des alertes.
 * Retourne `false` si l'envoi n'est pas configuré ; lève une erreur si l'envoi échoue.
 */
export async function sendAlertEmail(subject: string, text: string): Promise<boolean> {
  const c = config();
  if (!c) return false;
  await nodemailer.createTransport(c.transport).sendMail({ from: c.from, to: c.to, subject, text });
  return true;
}
