import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { portalEntries, user } from '@/db/schema';
import { canStudentReadEntry } from '@/modules/portal/policy';
import { activeStudentEntryScope } from '@/modules/portal/queries';
import { restaurantDetails } from '@/modules/portal/restaurants';
import { housingDetails } from '@/modules/portal/housing';
import { ticketTiers } from '@/modules/portal/tickets';
import { membershipOf, mobileSession, unauthorized } from '../../_shared';

export const dynamic = 'force-dynamic';

const labels: Record<string, string> = {
  product: 'أدوات ومستلزمات',
  housing: 'سكن طلابي',
  restaurant: 'مطاعم وكافيهات',
  ticket: 'تذاكر وفعاليات',
};

/** One marketplace item, with its menu, ticket tiers or housing details. */
export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  const { id } = await context.params;
  const membership = await membershipOf(session.userId);
  const [entry] = await db.select().from(portalEntries).where(eq(portalEntries.id, id)).limit(1);
  if (
    !entry ||
    !entry.published ||
    entry.archived ||
    !canStudentReadEntry(membership, entry, await activeStudentEntryScope(entry, membership))
  )
    return Response.json({ message: 'الخدمة غير متاحة.' }, { status: 404 });
  const [publisher] = await db
    .select({ name: user.name })
    .from(user)
    .where(eq(user.id, entry.authorId))
    .limit(1);
  const restaurant = restaurantDetails(entry.restaurantDetails);
  return Response.json({
    item: {
      id: entry.id,
      kind: entry.kind,
      title: entry.title,
      subtitle: entry.description,
      description: entry.description,
      priceMinor: entry.priceMinor,
      location: entry.location,
      imageUrl: entry.imageUrl,
      imageUrls: entry.imageUrls,
      badge: labels[entry.kind] ?? '',
      publisherName: publisher?.name ?? '',
      restaurant: {
        open: restaurant.open,
        delivery: restaurant.delivery,
        hours: restaurant.hours,
        menu: restaurant.menu,
      },
      housing: housingDetails(entry.housingDetails),
      ticketTiers: ticketTiers(entry.ticketTiers, entry.priceMinor),
      ticketType: entry.ticketType,
      capacity: entry.capacity,
      closesAt: entry.closesAt,
    },
  });
}
