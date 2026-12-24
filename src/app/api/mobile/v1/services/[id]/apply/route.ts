import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { portalEntries, portalNotifications, portalRequests } from '@/db/schema';
import { mobileSession, unauthorized } from '../../../_shared';

export const dynamic = 'force-dynamic';

/** Applies to a service entry: the same request the site's apply button creates. */
export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  const { id } = await context.params;
  let body: { note?: string };
  try {
    body = (await request.json()) as { note?: string };
  } catch {
    body = {};
  }
  const [entry] = await db
    .select()
    .from(portalEntries)
    .where(and(eq(portalEntries.id, id), eq(portalEntries.published, true)))
    .limit(1);
  if (!entry) return Response.json({ message: 'هذه الخدمة غير متاحة.' }, { status: 404 });
  if (entry.capacity === 0)
    return Response.json({ message: 'التقديم مغلق على هذه الخدمة.' }, { status: 409 });
  const duplicate = await db
    .select({ id: portalRequests.id })
    .from(portalRequests)
    .where(and(eq(portalRequests.entryId, entry.id), eq(portalRequests.userId, session.userId)))
    .limit(1);
  if (duplicate.length)
    return Response.json({ message: 'لديك طلب على هذه الخدمة بالفعل.' }, { status: 409 });
  const note = (body.note ?? '').trim().slice(0, 500);
  const reference = 'SH-' + crypto.randomUUID().replaceAll('-', '').slice(0, 12).toUpperCase();
  const requestId = crypto.randomUUID();
  await db.transaction(async (tx) => {
    await tx.insert(portalRequests).values({
      id: requestId,
      userId: session.userId,
      entryId: entry.id,
      kind: entry.kind,
      subject: entry.title.slice(0, 160),
      body: note || 'تقديم من تطبيق الطالب، بانتظار مراجعة الفريق.',
      reference,
      recipientId: entry.authorId,
      quantity: 1,
      unitPriceMinor: entry.priceMinor,
    });
    await tx.insert(portalNotifications).values({
      id: crypto.randomUUID(),
      userId: session.userId,
      title: 'تم استلام طلبك',
      body: reference,
      href: '/requests/' + requestId,
    });
  });
  return Response.json({ request: { id: requestId, reference } });
}
