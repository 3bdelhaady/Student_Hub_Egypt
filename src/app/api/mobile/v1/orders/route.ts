import { and, desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { portalEntries, portalNotifications, portalRequests } from '@/db/schema';
import { restaurantDetails } from '@/modules/portal/restaurants';
import { housingDetails } from '@/modules/portal/housing';
import { ticketTiers } from '@/modules/portal/tickets';
import { mobileSession, unauthorized } from '../_shared';

export const dynamic = 'force-dynamic';

const commerceKinds = ['product', 'housing', 'restaurant', 'ticket'];

/** My orders. */
export async function GET(request: Request) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  const rows = await db
    .select()
    .from(portalRequests)
    .where(eq(portalRequests.userId, session.userId))
    .orderBy(desc(portalRequests.createdAt))
    .limit(40);
  return Response.json({
    orders: rows.map((row) => ({
      id: row.id,
      reference: row.reference,
      title: row.subject,
      kind: row.kind,
      status: row.status,
      total: (row.orderDetails?.total ?? row.unitPriceMinor * row.quantity) as number,
      createdAt: row.createdAt.toISOString(),
    })),
  });
}

/** Places a cash order for one marketplace item, the same way the site checkout does. */
export async function POST(request: Request) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  let body: {
    entryId?: string;
    quantity?: number;
    ticketTierId?: string;
    cart?: { id: string; quantity: number }[];
    note?: string;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return Response.json({ message: 'بيانات غير صحيحة.' }, { status: 400 });
  }
  const entryId = (body.entryId ?? '').trim();
  const quantity = Math.max(1, Math.min(Number(body.quantity ?? 1) || 1, 20));
  if (!entryId) return Response.json({ message: 'العنصر غير محدد.' }, { status: 400 });
  const [entry] = await db
    .select()
    .from(portalEntries)
    .where(and(eq(portalEntries.id, entryId), eq(portalEntries.published, true)))
    .limit(1);
  if (!entry || !commerceKinds.includes(entry.kind))
    return Response.json({ message: 'هذا العنصر غير متاح للطلب.' }, { status: 404 });
  if (entry.capacity === 0)
    return Response.json({ message: 'التقديم مغلق على هذا العنصر.' }, { status: 409 });
  const restaurant = restaurantDetails(entry.restaurantDetails);
  const housing = housingDetails(entry.housingDetails);
  const cart = Array.isArray(body.cart) ? body.cart : [];
  const items =
    entry.kind === 'restaurant'
      ? cart
          .map((line) => {
            const menuItem = restaurant.menu.find((m) => m.id === line.id);
            if (!menuItem) return null;
            const count = Math.max(1, Math.min(Number(line.quantity) || 1, 20));
            return {
              id: menuItem.id,
              title: menuItem.title,
              quantity: count,
              unitPriceMinor: menuItem.priceMinor,
            };
          })
          .filter((line): line is { id: string; title: string; quantity: number; unitPriceMinor: number } => line !== null)
      : [];
  const menuTotal = items.reduce((sum, line) => sum + line.quantity * line.unitPriceMinor, 0);
  const tier =
    entry.kind === 'ticket'
      ? ticketTiers(entry.ticketTiers, entry.priceMinor).find(
          (t) => t.id === (body.ticketTierId ?? 'standard'),
        ) ?? ticketTiers(entry.ticketTiers, entry.priceMinor)[0]
      : undefined;
  const deposit = entry.kind === 'housing' ? Math.round(housing.deposit * 100) : 0;
  const serviceFee = entry.kind === 'housing' ? Math.round(housing.serviceFee * 100) : 0;
  const unitPrice = tier ? tier.priceMinor : items.length ? menuTotal : entry.priceMinor;
  const reference = 'SH-' + crypto.randomUUID().replaceAll('-', '').slice(0, 12).toUpperCase();
  const id = crypto.randomUUID();
  const note = (body.note ?? '').trim().slice(0, 400);
  await db.transaction(async (tx) => {
    await tx.insert(portalRequests).values({
      id,
      userId: session.userId,
      entryId: entry.id,
      kind: entry.kind,
      subject: entry.title,
      body:
        (note ? note + '\n\n' : '') +
        (tier ? 'نوع التذكرة: ' + tier.title + '\n' + tier.description + '\n' : '') +
        'طريقة الدفع: كاش، بانتظار تأكيد الناشر، لم يُحصّل مبلغ عبر التطبيق.',
      quantity,
      unitPriceMinor: unitPrice,
      reference,
      recipientId: entry.authorId,
      paymentMethod: 'cash',
      paymentStatus: 'unpaid',
      purpose: 'purchase',
      orderDetails: {
        deposit,
        serviceFee,
        total: unitPrice * quantity + deposit + serviceFee,
        items,
        ...(tier
          ? {
              ticketTier: {
                id: tier.id,
                title: tier.title,
                description: tier.description,
                unitPriceMinor: tier.priceMinor,
              },
            }
          : {}),
      },
    });
    await tx.insert(portalNotifications).values({
      id: crypto.randomUUID(),
      userId: session.userId,
      title: 'تم استلام طلبك',
      body: reference,
      href: '/requests/' + id,
    });
  });
  return Response.json({
    order: { id, reference, total: unitPrice * quantity + deposit + serviceFee },
  });
}
