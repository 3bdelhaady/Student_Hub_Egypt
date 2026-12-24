import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { portalRequests } from '@/db/schema';
import { mobileSession, unauthorized } from '../../_shared';

export const dynamic = 'force-dynamic';

/** One order with the stage it has reached. */
export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  const { id } = await context.params;
  const [row] = await db
    .select()
    .from(portalRequests)
    .where(and(eq(portalRequests.id, id), eq(portalRequests.userId, session.userId)))
    .limit(1);
  if (!row) return Response.json({ message: 'هذا الطلب غير موجود.' }, { status: 404 });
  const stage =
    row.status === 'completed' ? 2 : row.status === 'cancelled' ? -1 : row.status === 'pending' ? 0 : 1;
  return Response.json({
    order: {
      id: row.id,
      reference: row.reference,
      title: row.subject,
      kind: row.kind,
      status: row.status,
      stage,
      quantity: row.quantity,
      unitPriceMinor: row.unitPriceMinor,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
      body: row.body,
      total: (row.orderDetails?.total ?? row.unitPriceMinor * row.quantity) as number,
      items: row.orderDetails?.items ?? [],
      ticketTier: row.orderDetails?.ticketTier ?? null,
    },
  });
}
