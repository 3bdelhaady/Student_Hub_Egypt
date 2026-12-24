import { and, desc, eq, isNull } from 'drizzle-orm';
import { db } from '@/db';
import { portalNotifications } from '@/db/schema';
import { mobileSession, unauthorized } from '../_shared';

export const dynamic = 'force-dynamic';

/** The bell: my notifications, newest first. */
export async function GET(request: Request) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  const rows = await db
    .select()
    .from(portalNotifications)
    .where(eq(portalNotifications.userId, session.userId))
    .orderBy(desc(portalNotifications.createdAt))
    .limit(50);
  return Response.json({
    unread: rows.filter((row) => !row.readAt).length,
    notifications: rows.map((row) => ({
      id: row.id,
      title: row.title,
      body: row.body,
      href: row.href,
      read: row.readAt !== null,
      createdAt: row.createdAt.toISOString(),
    })),
  });
}

/** Marks one notification, or all of them, as read. */
export async function POST(request: Request) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  let body: { id?: string; all?: boolean };
  try {
    body = (await request.json()) as { id?: string; all?: boolean };
  } catch {
    body = { all: true };
  }
  const now = new Date();
  if (body.id) {
    await db
      .update(portalNotifications)
      .set({ readAt: now })
      .where(
        and(
          eq(portalNotifications.id, body.id),
          eq(portalNotifications.userId, session.userId),
        ),
      );
  } else {
    await db
      .update(portalNotifications)
      .set({ readAt: now })
      .where(and(eq(portalNotifications.userId, session.userId), isNull(portalNotifications.readAt)));
  }
  return Response.json({ ok: true });
}
