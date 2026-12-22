import {
  authEmailHtml,
  authEmailSubject,
  authEmailText,
  type AuthEmailKind,
} from './auth-email-html';
import { reportFailure } from './diagnostics';

export type AuthEmailProvider = 'brevo' | 'resend';

export function authEmailContent(kind: AuthEmailKind, url: string, origin: string) {
  const link = new URL(url);
  if (link.origin !== new URL(origin).origin || !link.pathname.startsWith('/api/auth/'))
    throw Error('Invalid authentication link');
  return {
    subject: authEmailSubject(kind),
    text: authEmailText(kind, link.href),
    html: authEmailHtml(kind, link.href),
  };
}

// AUTH_EMAIL_PROVIDER is optional: when it is empty the key that is present decides.
export function authEmailProvider(
  env: Record<string, string | undefined> = process.env,
): AuthEmailProvider {
  const chosen = (env.AUTH_EMAIL_PROVIDER || '').trim().toLowerCase();
  if (chosen) {
    if (chosen === 'brevo' || chosen === 'resend') return chosen;
    throw Error('AUTH_EMAIL_PROVIDER must be brevo or resend');
  }
  if (env.BREVO_API_KEY) return 'brevo';
  if (env.RESEND_API_KEY) return 'resend';
  throw Error('Email delivery requires BREVO_API_KEY or RESEND_API_KEY');
}

export function authEmailApiKey(
  provider: AuthEmailProvider,
  env: Record<string, string | undefined> = process.env,
) {
  const key = provider === 'brevo' ? env.BREVO_API_KEY : env.RESEND_API_KEY;
  if (!key) throw Error(`Missing ${provider === 'brevo' ? 'BREVO_API_KEY' : 'RESEND_API_KEY'}`);
  return key;
}

// Accepts "Name <address@domain>" or a bare address.
export function parseSenderAddress(from: string) {
  const value = (from || '').trim();
  const bracketed = /^(.*?)\s*<([^<>]+)>$/.exec(value);
  const email = (bracketed ? bracketed[2] : value).trim();
  if (!/^[^\s@]+@[^\s@]+$/.test(email))
    throw Error('AUTH_EMAIL_FROM must contain an email address');
  const name = bracketed ? bracketed[1].replace(/^"|"$/g, '').trim() : '';
  return name ? { name, email } : { email };
}

export type AuthEmailRequest = {
  url: string;
  headers: Record<string, string>;
  body: Record<string, unknown>;
};

export function authEmailRequest(
  provider: AuthEmailProvider,
  from: string,
  to: string,
  content: { subject: string; text: string; html: string },
  apiKey: string,
): AuthEmailRequest {
  if (provider === 'brevo')
    return {
      url: 'https://api.brevo.com/v3/smtp/email',
      headers: {
        accept: 'application/json',
        'api-key': apiKey,
        'content-type': 'application/json',
      },
      body: {
        sender: parseSenderAddress(from),
        to: [{ email: to }],
        subject: content.subject,
        textContent: content.text,
        htmlContent: content.html,
      },
    };
  return {
    url: 'https://api.resend.com/emails',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: { from, to: [to], subject: content.subject, text: content.text, html: content.html },
  };
}

export async function sendAuthEmail(
  kind: 'verify' | 'reset',
  email: string,
  url: string,
  origin: string,
) {
  const content = authEmailContent(kind, url, origin);
  try {
    const provider = authEmailProvider();
    const request = authEmailRequest(
      provider,
      process.env.AUTH_EMAIL_FROM || '',
      email,
      content,
      authEmailApiKey(provider),
    );
    const response = await fetch(request.url, {
      method: 'POST',
      headers: request.headers,
      body: JSON.stringify(request.body),
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw Error('Email delivery failed');
  } catch {
    reportFailure('identity.email-delivery');
    throw Error('Email delivery unavailable');
  }
}
