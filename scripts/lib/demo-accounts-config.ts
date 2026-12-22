export type DemoAccountsConfig = { password: string };
// The four demo accounts share one password the owner types himself. Everything here fails closed:
// a missing variable means nothing runs, and a weak password is refused before any row is written.
export function readProvisionConfig(env: Record<string, string | undefined>): DemoAccountsConfig {
  if (env.DEMO_ACCOUNTS_ENABLED !== 'true')
    throw new Error('Set DEMO_ACCOUNTS_ENABLED=true to provision the demo accounts.');
  if (env.DEMO_MODE !== 'true') throw new Error('Demo mode required.');
  if (env.VERCEL && env.VERCEL_ENV !== 'production')
    throw new Error('Production deployment required.');
  if (!env.VERCEL && env.DEMO_PROVISION_ALLOW_LOCAL !== 'true')
    throw new Error('Disposable local database acknowledgement required.');
  const password = env.DEMO_ACCOUNTS_PASSWORD;
  if (!password || password.length < 24 || password.length > 128)
    throw new Error('DEMO_ACCOUNTS_PASSWORD must be 24-128 characters.');
  return { password };
}
