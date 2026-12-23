import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readProvisionConfig, DEMO_ACCOUNTS } from '../scripts/lib/demo-accounts-config';
const base = {
  DEMO_MODE: 'true',
  DEMO_ACCOUNTS_ENABLED: 'true',
  DEMO_ACCOUNTS_PASSWORD: 'a'.repeat(24),
  VERCEL: '1',
  VERCEL_ENV: 'production',
};
test('demo account provisioning refuses to run without a complete, explicit setup', () => {
  assert.throws(() => readProvisionConfig({}));
  assert.throws(() => readProvisionConfig({ ...base, DEMO_ACCOUNTS_ENABLED: undefined }));
  assert.throws(() => readProvisionConfig({ ...base, DEMO_MODE: 'false' }));
  assert.throws(() => readProvisionConfig({ ...base, VERCEL_ENV: 'preview' }));
  assert.throws(() => readProvisionConfig({ ...base, DEMO_ACCOUNTS_PASSWORD: 'short' }));
  assert.throws(() => readProvisionConfig({ ...base, DEMO_ACCOUNTS_PASSWORD: 'a'.repeat(129) }));
  assert.throws(() => readProvisionConfig({ ...base, VERCEL: undefined }));
  assert.deepEqual(readProvisionConfig(base), { password: 'a'.repeat(24) });
  assert.deepEqual(
    readProvisionConfig({ ...base, VERCEL: undefined, DEMO_PROVISION_ALLOW_LOCAL: 'true' }),
    {
      password: 'a'.repeat(24),
    },
  );
});

test('every demo address is stored the way the sign-in lookup compares it', () => {
  assert.equal(DEMO_ACCOUNTS.length, 4);
  for (const account of DEMO_ACCOUNTS)
    assert.equal(account.email, account.email.toLowerCase(), account.email);
});
