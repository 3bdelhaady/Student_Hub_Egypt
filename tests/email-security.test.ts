import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import {
  emailSecurityConfig,
  needsEmailVerification,
} from '../src/modules/identity/email-security';
import {
  authEmailContent,
  authEmailProvider,
  authEmailRequest,
  parseSenderAddress,
} from '../src/lib/auth-email';
test('email gate preserves old accounts and requires complete setup', () => {
  assert.equal(emailSecurityConfig({}).enabled, false);
  assert.throws(() => emailSecurityConfig({ AUTH_EMAIL_ENABLED: 'true' }));
  const config = { enabled: true, requiredFrom: Date.parse('2026-01-01') };
  assert.equal(
    needsEmailVerification({ emailVerified: false, createdAt: '2025-01-01' }, config),
    false,
  );
  assert.equal(
    needsEmailVerification({ emailVerified: false, createdAt: '2026-02-01' }, config),
    true,
  );
  assert.equal(
    needsEmailVerification({ emailVerified: true, createdAt: '2026-02-01' }, config),
    false,
  );
  assert.throws(() =>
    authEmailContent(
      'reset',
      'https://evil.example/api/auth/reset-password/x',
      'https://hub.example',
    ),
  );
});
test('provider selection and request shape stay explicit', () => {
  assert.throws(() => authEmailProvider({}));
  assert.equal(authEmailProvider({ BREVO_API_KEY: 'k' }), 'brevo');
  assert.equal(authEmailProvider({ RESEND_API_KEY: 'k' }), 'resend');
  assert.equal(authEmailProvider({ BREVO_API_KEY: 'k', AUTH_EMAIL_PROVIDER: 'Resend' }), 'resend');
  assert.throws(() => authEmailProvider({ AUTH_EMAIL_PROVIDER: 'sendgrid' }));
  assert.deepEqual(parseSenderAddress('Student Hub Egypt <no-reply@hub.example>'), {
    name: 'Student Hub Egypt',
    email: 'no-reply@hub.example',
  });
  assert.deepEqual(parseSenderAddress('no-reply@hub.example'), { email: 'no-reply@hub.example' });
  assert.throws(() => parseSenderAddress('Student Hub Egypt'));
  const content = authEmailContent(
    'verify',
    'https://hub.example/api/auth/x?token=1',
    'https://hub.example',
  );
  const brevo = authEmailRequest(
    'brevo',
    'Student Hub Egypt <no-reply@hub.example>',
    'person@example.test',
    content,
    'brevo-key',
  );
  assert.equal(brevo.url, 'https://api.brevo.com/v3/smtp/email');
  assert.equal(brevo.headers['api-key'], 'brevo-key');
  assert.deepEqual(brevo.body.sender, { name: 'Student Hub Egypt', email: 'no-reply@hub.example' });
  assert.deepEqual(brevo.body.to, [{ email: 'person@example.test' }]);
  assert.equal(brevo.body.textContent, content.text);
  assert.equal(brevo.body.subject, content.subject);
  const resend = authEmailRequest(
    'resend',
    'no-reply@hub.example',
    'person@example.test',
    content,
    'resend-key',
  );
  assert.equal(resend.url, 'https://api.resend.com/emails');
  assert.equal(resend.headers.Authorization, 'Bearer resend-key');
  assert.deepEqual(resend.body.to, ['person@example.test']);
  assert.equal(resend.body.from, 'no-reply@hub.example');
});
test('the authentication email carries an English HTML card and a plain-text twin', () => {
  const content = authEmailContent(
    'verify',
    'https://hub.example/api/auth/verify-email?token=1&a=2',
    'https://hub.example',
  );
  assert.match(content.subject, /^Confirm your Student Hub Egypt email address$/);
  assert.match(content.html, /^<!DOCTYPE html>/);
  assert.match(content.html, /Verify my email/);
  assert.match(content.html, /color-scheme" content="light dark"/);
  assert.match(content.html, /@media \(prefers-color-scheme: dark\)/);
  assert.ok(
    content.html.includes('href="https://hub.example/api/auth/verify-email?token=1&amp;a=2"'),
    'the button points at the escaped link',
  );
  assert.ok(content.text.startsWith('STUDENT HUB'));
  assert.ok(content.text.includes('https://hub.example/api/auth/verify-email?token=1&a=2'));
  assert.ok(!content.html.includes('utm_') && !content.html.includes('<img'));
  const reset = authEmailContent(
    'reset',
    'https://hub.example/api/auth/reset-password/tok?token=1',
    'https://hub.example',
  );
  assert.match(reset.subject, /^Reset your Student Hub Egypt password$/);
  assert.match(reset.html, /Choose a new password/);
});
test('activation accepts either provider key', () => {
  const base = {
    AUTH_EMAIL_ENABLED: 'true',
    AUTH_EMAIL_REQUIRED_FROM: '2026-01-01T00:00:00Z',
    AUTH_EMAIL_FROM: 'no-reply@hub.example',
  };
  assert.equal(emailSecurityConfig({ ...base, BREVO_API_KEY: 'k' }).enabled, true);
  assert.equal(emailSecurityConfig({ ...base, RESEND_API_KEY: 'k' }).enabled, true);
  assert.throws(() => emailSecurityConfig(base));
  assert.throws(() => emailSecurityConfig({ ...base, AUTH_EMAIL_PROVIDER: 'brevo' }));
  assert.throws(() =>
    emailSecurityConfig({ ...base, BREVO_API_KEY: 'k', AUTH_EMAIL_PROVIDER: 'sendgrid' }),
  );
});
test('disposable verification and recovery integration', () => {
  const root = process.cwd(),
    temp = fs.mkdtempSync(path.join(os.tmpdir(), 'hub-email-test-'));
  const env = {
    ...process.env,
    DATABASE_URL: '',
    VERCEL: '',
    DEMO_MODE: 'true',
    BETTER_AUTH_URL: 'http://localhost:3000',
    BETTER_AUTH_SECRET: randomBytes(40).toString('hex'),
    AUTH_EMAIL_ENABLED: 'true',
    AUTH_EMAIL_REQUIRED_FROM: '2026-01-01T00:00:00Z',
    AUTH_EMAIL_FROM: 'Student Hub Egypt <no-reply@studenthubeg.tech>',
    AUTH_EMAIL_PROVIDER: 'brevo',
    BREVO_API_KEY: 'disposable-mocked-no-actual-key',
    RESEND_API_KEY: '',
  };
  const run = (file: string) =>
    spawnSync(
      process.execPath,
      ['--import', path.join(root, 'node_modules/tsx/dist/loader.mjs'), path.join(root, file)],
      { cwd: temp, env, encoding: 'utf8', timeout: 45000 },
    );
  try {
    fs.symlinkSync(path.join(root, 'migrations'), path.join(temp, 'migrations'));
    fs.symlinkSync(path.join(root, 'tsconfig.json'), path.join(temp, 'tsconfig.json'));
    fs.symlinkSync(path.join(root, 'src'), path.join(temp, 'src'));
    fs.symlinkSync(path.join(root, 'node_modules'), path.join(temp, 'node_modules'));
    const migration = run('scripts/migrate.ts');
    assert.equal(migration.status, 0, migration.stderr);
    const result = run('scripts/test-email-security.ts');
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /Verified signup/);
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
});
