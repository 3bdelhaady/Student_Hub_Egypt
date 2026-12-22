import { readProvisionConfig } from './lib/demo-accounts-config';
import { loadEnvConfig } from '@next/env';
loadEnvConfig(process.cwd());

// Creates the four demo accounts Mahmoud asked for, from one password he types himself.
// It never deletes anything, never overwrites an existing account, and refuses to run
// unless every variable is present. Run it once, then remove the variables from the host.
const accounts = [
  {
    email: 'StudentAffairs@studenthub.test',
    name: 'وكيل شؤون الطلاب',
    role: 'student_affairs',
    signupKind: 'student_affairs',
  },
  { email: 'student@studenthub.test', name: 'حساب الطالب', role: 'student', signupKind: 'student' },
  { email: 'admin@studenthub.test', name: 'مسؤول المنصة', role: 'admin', signupKind: null },
  {
    email: 'SuperAgent@studenthub.test',
    name: 'وكيل قطاع خاص - المتجر',
    role: 'private_sector',
    signupKind: 'private_sector',
  },
] as const;

async function main() {
  // Disabled is a normal state: the deploy chain runs this on every build and must not fail when
  // the owner has not asked for the accounts.
  if (process.env.DEMO_ACCOUNTS_ENABLED !== 'true') {
    console.log('Demo accounts v3 provisioning disabled.');
    return;
  }
  const config = readProvisionConfig(process.env);
  const { db } = await import('../src/db');
  const s = await import('../src/db/schema');
  const { eq, inArray, sql } = await import('drizzle-orm');
  const { hashPassword } = await import('better-auth/crypto');

  const emails = accounts.map((a) => a.email);
  const [claim] = await db
    .select()
    .from(s.demoProvisionRuns)
    .where(eq(s.demoProvisionRuns.id, 'demo-accounts-v3'))
    .limit(1);
  if (claim) {
    console.log('Demo accounts v3 already provisioned. Nothing changed.');
    return;
  }
  const existing = await db
    .select({ email: s.user.email })
    .from(s.user)
    .where(
      inArray(
        sql`lower(${s.user.email})`,
        emails.map((e) => e.toLowerCase()),
      ),
    );
  if (existing.length)
    throw new Error(
      'Refused: an account with one of these addresses already exists (' +
        existing.map((e) => e.email).join(', ') +
        '). Nothing was created.',
    );

  const [faculty] = await db
    .select()
    .from(s.faculties)
    .where(eq(s.faculties.id, 'demo-computing'))
    .limit(1);
  const [institution] = await db
    .select()
    .from(s.institutions)
    .where(eq(s.institutions.id, 'demo-institution'))
    .limit(1);
  const [store] = await db
    .select()
    .from(s.institutions)
    .where(eq(s.institutions.id, 'demo-library'))
    .limit(1);
  if (!faculty || !institution || !store)
    throw new Error('Run migrations and the demo seed before provisioning.');

  const password = await hashPassword(config.password);
  const storeRights = Object.fromEntries(
    ['product', 'housing', 'restaurant', 'ticket', 'trip'].map((key) => [
      key,
      { canRead: true, canEdit: true, canPublish: true },
    ]),
  );

  const result = await db.transaction(async (tx) => {
    const [claimed] = await tx
      .insert(s.demoProvisionRuns)
      .values({ id: 'demo-accounts-v3' })
      .onConflictDoNothing()
      .returning({ id: s.demoProvisionRuns.id });
    if (!claimed) return 'unchanged';

    const ids: Record<string, string> = {};
    for (const account of accounts) {
      const id = crypto.randomUUID();
      ids[account.role] = id;
      await tx.insert(s.user).values({
        id,
        name: account.name,
        email: account.email,
        emailVerified: true,
        ...(account.signupKind ? { signupKind: account.signupKind } : {}),
      });
      await tx.insert(s.account).values({
        id: crypto.randomUUID(),
        userId: id,
        accountId: id,
        providerId: 'credential',
        password,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }

    await tx.insert(s.memberships).values([
      {
        id: crypto.randomUUID(),
        userId: ids.student,
        universityId: faculty.universityId,
        facultyId: faculty.id,
        faculty: faculty.name,
        role: 'student',
        status: 'active',
      },
      {
        id: crypto.randomUUID(),
        userId: ids.admin,
        universityId: faculty.universityId,
        facultyId: null,
        faculty: '',
        role: 'admin',
        status: 'active',
      },
    ]);
    await tx.insert(s.platformAdmins).values({ userId: ids.admin });
    await tx.insert(s.institutionAgents).values([
      {
        id: crypto.randomUUID(),
        userId: ids.student_affairs,
        institutionId: institution.id,
        universityId: faculty.universityId,
        facultyId: faculty.id,
        department: 'student_affairs',
        isSuperAgent: true,
        position: 'representative',
        status: 'active',
        canRead: true,
        canEdit: true,
        canPublish: true,
      },
      {
        id: crypto.randomUUID(),
        userId: ids.private_sector,
        institutionId: store.id,
        universityId: null,
        facultyId: null,
        department: 'private_sector',
        position: 'representative',
        status: 'active',
        canRead: true,
        canEdit: true,
        canPublish: true,
        sectionPermissions: storeRights,
      },
    ]);
    await tx.insert(s.institutionAuditEvents).values({
      id: crypto.randomUUID(),
      actorId: null,
      institutionId: institution.id,
      action: 'demo.accounts-v3-provisioned-by-operator',
      entityId: ids.admin,
    });
    return 'created';
  });

  console.log(
    result === 'created'
      ? 'Four demo accounts created: StudentAffairs@, student@, admin@ and SuperAgent@studenthub.test. All verified and able to sign in with DEMO_ACCOUNTS_PASSWORD.'
      : 'Demo accounts v3 already provisioned. Nothing changed.',
  );
  console.log(
    'Remove DEMO_ACCOUNTS_ENABLED and DEMO_ACCOUNTS_PASSWORD from the host after this run, then redeploy. Removing variables does not revoke accounts.',
  );
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(
      'Demo account provisioning refused: ' +
        (error instanceof Error ? error.message : 'unknown error') +
        ' No secrets were logged.',
    );
    process.exit(1);
  });
