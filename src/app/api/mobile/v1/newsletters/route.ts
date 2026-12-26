import { and, desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { newsletterSubscriptions, posts, universities } from '@/db/schema';
import { membershipOf, mobileSession, unauthorized } from '../_shared';

export const dynamic = 'force-dynamic';

/** The student's newsletters: the university's published posts. */
export async function GET(request: Request) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  const membership = await membershipOf(session.userId);
  const rows = await db
    .select()
    .from(posts)
    .where(eq(posts.published, true))
    .orderBy(desc(posts.createdAt))
    .limit(40);
  const [university] = membership
    ? await db
        .select({ id: universities.id, name: universities.name })
        .from(universities)
        .where(eq(universities.id, membership.universityId))
        .limit(1)
    : [];
  const newsletters = rows
    .filter((row) => !membership || row.universityId === membership.universityId)
    .map((row) => ({
      id: row.id,
      title: row.title,
      excerpt: row.excerpt,
      body: row.body,
      kind: row.kind,
      category: row.category,
      createdAt: row.createdAt,
      entityType: 'university',
      entityId: row.universityId,
      entityName: university?.name ?? '',
    }));
  const subscriptions = await db
    .select({
      entityType: newsletterSubscriptions.entityType,
      entityId: newsletterSubscriptions.entityId,
    })
    .from(newsletterSubscriptions)
    .where(eq(newsletterSubscriptions.userId, session.userId));
  return Response.json({
    newsletters,
    entities: university ? [{ type: 'university', id: university.id, name: university.name }] : [],
    subscriptions,
  });
}

/** Follows or unfollows one entity. */
export async function POST(request: Request) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  let payload: { entityType?: string; entityId?: string; subscribed?: boolean };
  try {
    payload = (await request.json()) as { entityType?: string; entityId?: string; subscribed?: boolean };
  } catch {
    return Response.json({ message: 'تعذر قراءة الطلب.' }, { status: 400 });
  }
  const entityId = String(payload.entityId ?? '');
  const entityType = String(payload.entityType ?? '');
  if (!entityId || !entityType) return Response.json({ message: 'الجهة غير متاحة.' }, { status: 400 });
  if (payload.subscribed === false)
    await db
      .delete(newsletterSubscriptions)
      .where(
        and(
          eq(newsletterSubscriptions.userId, session.userId),
          eq(newsletterSubscriptions.entityId, entityId),
        ),
      );
  else
    await db
      .insert(newsletterSubscriptions)
      .values({ userId: session.userId, entityType: 'organization', entityId })
      .onConflictDoNothing();
  const subscriptions = await db
    .select({
      entityType: newsletterSubscriptions.entityType,
      entityId: newsletterSubscriptions.entityId,
    })
    .from(newsletterSubscriptions)
    .where(eq(newsletterSubscriptions.userId, session.userId));
  return Response.json({ subscriptions });
}
