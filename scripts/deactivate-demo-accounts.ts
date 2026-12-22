import { loadEnvConfig } from '@next/env';
loadEnvConfig(process.cwd());

// Deactivates the legacy demo accounts. It never deletes a row: a person's orders, requests,
// votes and audit trail keep pointing at a real account, and every state it sets can be undone.
// A platform admin has no supported "inactive" state in this schema, so the run stops and says so
// instead of inventing one.
const legacy = [
  { email: 'demo.student@studenthub.test', label: 'demo student' },
  { email: 'demo.agent@studenthub.test', label: 'demo Student Affairs agent' },
  { email: 'demo.admin@studenthub.test', label: 'demo platform admin' },
];
const storeReviewPattern = 'store-review-%@example.test';
const confirmation = 'deactivate-legacy-demo-accounts';

function readConfig(env: Record<string, string | undefined>) {
  if (env.DEMO_DEACTIVATE_ENABLED !== 'true')
    throw new Error('Set DEMO_DEACTIVATE_ENABLED=true to review or run the deactivation.');
  if (env.DEMO_MODE !== 'true') throw new Error('Demo mode required.');
  if (env.VERCEL && env.VERCEL_ENV !== 'production')
    throw new Error('Production deployment required.');
  if (!env.VERCEL && env.DEMO_PROVISION_ALLOW_LOCAL !== 'true')
    throw new Error('Disposable local database acknowledgement required.');
  const confirmed = env.DEMO_DEACTIVATE_CONFIRM === confirmation;
  const allowActiveAdmin = env.DEMO_DEACTIVATE_ALLOW_ACTIVE_ADMIN === 'true';
  return { confirmed, allowActiveAdmin };
}

async function main() {
  // Disabled is a normal state: the deploy chain runs this on every build and must not fail when
  // the owner has not asked for the deactivation.
  if (process.env.DEMO_DEACTIVATE_ENABLED !== 'true') {
    console.log('Legacy demo account deactivation disabled.');
    return;
  }
  const { confirmed, allowActiveAdmin } = readConfig(process.env);
  const { db } = await import('../src/db');
  const s = await import('../src/db/schema');
  const { eq, ilike, inArray } = await import('drizzle-orm');

  const people = await db
    .select({ id: s.user.id, email: s.user.email })
    .from(s.user)
    .where(
      inArray(
        s.user.email,
        legacy.map((l) => l.email),
      ),
    );
  const reviewAgents = await db
    .select({ id: s.user.id, email: s.user.email })
    .from(s.user)
    .where(ilike(s.user.email, storeReviewPattern));
  const targets = [...people, ...reviewAgents];
  if (!targets.length) {
    console.log('No legacy demo account was found. Nothing to deactivate.');
    return;
  }
  const ids = targets.map((t) => t.id);
  const admins = await db
    .select({ userId: s.platformAdmins.userId })
    .from(s.platformAdmins)
    .where(inArray(s.platformAdmins.userId, ids));
  const members = await db
    .select({ id: s.memberships.id, userId: s.memberships.userId, status: s.memberships.status })
    .from(s.memberships)
    .where(inArray(s.memberships.userId, ids));
  const agents = await db
    .select({
      id: s.institutionAgents.id,
      userId: s.institutionAgents.userId,
      status: s.institutionAgents.status,
    })
    .from(s.institutionAgents)
    .where(inArray(s.institutionAgents.userId, ids));

  console.log('Found ' + targets.length + ' legacy account(s):');
  for (const t of targets) {
    const isAdmin = admins.some((a) => a.userId === t.id);
    const membership = members.filter((m) => m.userId === t.id).map((m) => m.status);
    const agent = agents.filter((a) => a.userId === t.id).map((a) => a.status);
    console.log(
      '  ' +
        t.email +
        ' | memberships: ' +
        (membership.join(', ') || 'none') +
        ' | agents: ' +
        (agent.join(', ') || 'none') +
        ' | platform admin: ' +
        (isAdmin ? 'yes' : 'no'),
    );
  }
  if (admins.length && !allowActiveAdmin)
    throw new Error(
      'Refused: a platform admin has no supported inactive state in this schema (' +
        admins.length +
        ' of the targets is one). Nothing was changed. Either keep that account active and rerun with DEMO_DEACTIVATE_ALLOW_ACTIVE_ADMIN=true to deactivate the rest, or decide separately what happens to the admin.',
    );

  if (!confirmed) {
    console.log(
      'Plan only. Set DEMO_DEACTIVATE_CONFIRM=' +
        confirmation +
        ' to suspend these memberships and agents. Nothing was changed.',
    );
    return;
  }
  const suspendedMemberships = members.filter((m) => m.status !== 'suspended').length;
  const suspendedAgents = agents.filter((a) => a.status !== 'suspended').length;
  await db.transaction(async (tx) => {
    for (const membership of members)
      await tx
        .update(s.memberships)
        .set({ status: 'suspended' })
        .where(eq(s.memberships.id, membership.id));
    for (const agent of agents)
      await tx
        .update(s.institutionAgents)
        .set({ status: 'suspended' })
        .where(eq(s.institutionAgents.id, agent.id));
    if (admins.length)
      console.log(
        'Platform admin left active on purpose: ' +
          admins.length +
          ' account(s) keep administrator rights until a supported removal exists.',
      );
  });
  console.log(
    'Deactivated ' +
      suspendedMemberships +
      ' membership(s) and ' +
      suspendedAgents +
      ' agent record(s). No row was deleted; every change can be undone by setting the status back.',
  );
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(
      'Demo deactivation refused: ' +
        (error instanceof Error ? error.message : 'unknown error') +
        ' No secrets were logged.',
    );
    process.exit(1);
  });
