import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { portalRequests } from '@/db/schema';
import { mobileSession, unauthorized } from '../../_shared';

export const dynamic = 'force-dynamic';

const stageOf: Record<string, number> = {
  pending: 0,
  reviewing: 1,
  accepted: 1,
  completed: 2,
};

/** One order or request with its progress. */
export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  const { id } = await context.params;
  const [row] = await db
    .select()
    .from(portalRequests)
    .where(and(eq(portalRequests.id, id), eq(portalRequests.userId, session.userId)))
    .limit(1);
  if (!row) return Response.json({ message: 'الطلب غير موجود.' }, { status: 404 });
  const details = row.orderDetails ?? {};
  return Response.json({
    order: {
      id: row.id,
      reference: row.reference,
      title: row.subject,
      kind: row.kind,
      status: row.status,
      total:
        (details.total ?? row.quantity * row.unitPriceMinor + (details.deposit ?? 0) + (details.serviceFee ?? 0)) ||
        row.quantity * row.unitPriceMinor,
      createdAt: row.createdAt,
      stage: stageOf[row.status] ?? 0,
      body: row.body,
      items: details.items ?? [],
      ticketTier: details.ticketTier ?? null,
    },
  });
}
