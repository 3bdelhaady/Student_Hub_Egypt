import { and, desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { portalNotifications, portalRequests } from '@/db/schema';
import { mobileSession, unauthorized } from '../_shared';

export const dynamic = 'force-dynamic';

/** My support tickets. */
export async function GET(request: Request) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  const rows = await db
    .select()
    .from(portalRequests)
    .where(and(eq(portalRequests.userId, session.userId), eq(portalRequests.kind, 'support')))
    .orderBy(desc(portalRequests.createdAt))
    .limit(20);
  return Response.json({
    tickets: rows.map((row) => ({
      id: row.id,
      reference: row.reference,
      subject: row.subject,
      body: row.body,
      status: row.status,
      createdAt: row.createdAt.toISOString(),
    })),
  });
}

/** Opens a support ticket, the same request the site's help page creates. */
export async function POST(request: Request) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  let body: { subject?: string; message?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return Response.json({ message: 'بيانات غير صحيحة.' }, { status: 400 });
  }
  const subject = (body.subject ?? '').trim().slice(0, 160);
  const message = (body.message ?? '').trim().slice(0, 2000);
  if (subject.length < 3 || message.length < 5)
    return Response.json({ message: 'اكتب موضوعًا ورسالة واضحة.' }, { status: 400 });
  const reference = 'SH-' + crypto.randomUUID().replaceAll('-', '').slice(0, 12).toUpperCase();
  const id = crypto.randomUUID();
  await db.transaction(async (tx) => {
    await tx.insert(portalRequests).values({
      id,
      userId: session.userId,
      kind: 'support',
      subject,
      body: message,
      reference,
      status: 'pending',
      quantity: 1,
      unitPriceMinor: 0,
    });
    await tx.insert(portalNotifications).values({
      id: crypto.randomUUID(),
      userId: session.userId,
      title: 'تم استلام تذكرة الدعم',
      body: reference,
      href: '/requests/' + id,
    });
  });
  return Response.json({ ticket: { id, reference } });
}
