import { and, desc, eq, sql } from 'drizzle-orm';
import { db } from '@/db';
import { portalEntries, portalNotifications, portalRequests } from '@/db/schema';
import { canStudentReadEntry } from '@/modules/portal/policy';
import { activeStudentEntryScope } from '@/modules/portal/queries';
import { priceCart, restaurantDetails } from '@/modules/portal/restaurants';
import { priceTicket } from '@/modules/portal/tickets';
import { housingDetails } from '@/modules/portal/housing';
import { membershipOf, mobileSession, unauthorized } from '../_shared';

export const dynamic = 'force-dynamic';

const labels: Record<string, string> = {
  product: 'أدوات ومستلزمات',
  housing: 'سكن طلابي',
  restaurant: 'مطاعم وكافيهات',
  ticket: 'تذاكر وفعاليات',
  service: 'خدمة',
  support: 'بطاقة تواصل',
};

function summaryOf(row: {
  id: string;
  reference: string;
  subject: string;
  kind: string;
  status: string;
  quantity: number;
  unitPriceMinor: number;
  createdAt: Date;
}) {
  return {
    id: row.id,
    reference: row.reference,
    title: row.subject,
    kind: row.kind,
    kindLabel: labels[row.kind] ?? '',
    status: row.status,
    total: row.quantity * row.unitPriceMinor,
    createdAt: row.createdAt,
  };
}

/** Everything the student already ordered or asked for, newest first. */
export async function GET(request: Request) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  const rows = await db
    .select({
      id: portalRequests.id,
      reference: portalRequests.reference,
      subject: portalRequests.subject,
      kind: portalRequests.kind,
      status: portalRequests.status,
      quantity: portalRequests.quantity,
      unitPriceMinor: portalRequests.unitPriceMinor,
      createdAt: portalRequests.createdAt,
    })
    .from(portalRequests)
    .where(eq(portalRequests.userId, session.userId))
    .orderBy(desc(portalRequests.createdAt))
    .limit(50);
  return Response.json({ orders: rows.map(summaryOf) });
}

type CartRow = { id?: string; quantity?: number };

/** Places a marketplace order the same way the site's checkout does. */
export async function POST(request: Request) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  const membership = await membershipOf(session.userId);
  if (!membership || membership.role !== 'student' || membership.status !== 'active')
    return Response.json({ message: 'العضوية الجامعية غير مفعّلة.' }, { status: 403 });
  let body: {
    entryId?: string;
    quantity?: number;
    cart?: CartRow[];
    note?: string;
    ticketTierId?: string;
    purpose?: string;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return Response.json({ message: 'تعذر قراءة الطلب.' }, { status: 400 });
  }
  const entryId = (body.entryId ?? '').trim();
  if (!entryId) return Response.json({ message: 'اختر الخدمة أولًا.' }, { status: 400 });
  const [entry] = await db.select().from(portalEntries).where(eq(portalEntries.id, entryId)).limit(1);
  if (
    !entry ||
    !['product', 'housing', 'restaurant', 'ticket'].includes(entry.kind) ||
    !canStudentReadEntry(
      membership,
      entry,
      await activeStudentEntryScope(entry, membership),
    ) ||
    entry.capacity === 0 ||
    (entry.closesAt && entry.closesAt <= new Date())
  )
    return Response.json({ message: 'الخدمة غير متاحة حاليًا.' }, { status: 400 });
  const [recent] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(portalRequests)
    .where(
      and(
        eq(portalRequests.userId, session.userId),
        sql`${portalRequests.createdAt} > now() - interval '10 minutes'`,
      ),
    );
  if (Number(recent?.count ?? 0) >= 10)
    return Response.json(
      { message: 'أرسلت طلبات كثيرة في وقت قصير، حاول بعد قليل.' },
      { status: 429 },
    );
  const inspection = body.purpose === 'inspection' && entry.kind === 'housing';
  const quantity = ['housing', 'restaurant'].includes(entry.kind)
    ? 1
    : Math.min(Math.max(Number(body.quantity) || 1, 1), 99);
  if (entry.capacity !== null && entry.capacity < quantity)
    return Response.json({ message: 'الكمية أكبر من المتاح.' }, { status: 400 });
  let items: { id: string; title: string; quantity: number; unitPriceMinor: number }[] = [];
  let tier: { id: string; title: string; description: string; priceMinor: number } | undefined;
  try {
    if (entry.kind === 'restaurant')
      items = priceCart(restaurantDetails(entry.restaurantDetails).menu, body.cart ?? []);
    if (entry.kind === 'ticket')
      tier = priceTicket(entry.ticketTiers, entry.priceMinor, body.ticketTierId ?? 'standard');
  } catch {
    return Response.json({ message: 'راجع اختيارك، الصنف غير متاح.' }, { status: 400 });
  }
  const housing = housingDetails(entry.housingDetails);
  const deposit = entry.kind === 'housing' && !inspection ? Math.round(housing.deposit * 100) : 0;
  const serviceFee =
    entry.kind === 'housing' && !inspection ? Math.round(housing.serviceFee * 100) : 0;
  const menuTotal = items.reduce((sum, item) => sum + item.quantity * item.unitPriceMinor, 0);
  const unitPrice = inspection
    ? 0
    : tier
      ? tier.priceMinor
      : items.length
        ? menuTotal
        : entry.priceMinor;
  const note = (body.note ?? '').trim().slice(0, 600);
  const id = crypto.randomUUID();
  const reference = 'SH-' + crypto.randomUUID().replaceAll('-', '').slice(0, 12).toUpperCase();
  const total = unitPrice * quantity + deposit + serviceFee;
  await db.transaction(async (tx) => {
    await tx.insert(portalRequests).values({
      id,
      userId: session.userId,
      entryId: entry.id,
      kind: entry.kind,
      subject: (inspection ? 'طلب معاينة: ' : '') + entry.title.slice(0, 140),
      body:
        (tier ? 'نوع التذكرة: ' + tier.title + '\n' + tier.description + '\n' : '') +
        (note ? 'ملاحظات: ' + note + '\n' : '') +
        (inspection
          ? 'طلب معاينة السكن، بانتظار تأكيد الناشر.'
          : 'الدفع كاش عند الاستلام، بانتظار تأكيد الناشر، لم يُحصّل أي مبلغ في التطبيق.'),
      quantity,
      unitPriceMinor: unitPrice,
      reference,
      recipientId: entry.authorId,
      paymentMethod: inspection ? '' : 'cash',
      paymentStatus: inspection ? '' : 'unpaid',
      purpose: inspection ? 'inspection' : 'purchase',
      orderDetails: {
        deposit,
        serviceFee,
        total,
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
        ...(items.length ? { items } : {}),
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
    order: {
      id,
      reference,
      title: entry.title,
      kind: entry.kind,
      status: 'pending',
      total,
      createdAt: new Date(),
    },
  });
}
