import { and, eq, isNull, or } from 'drizzle-orm';
import { db } from '@/db';
import { portalEntries, user } from '@/db/schema';
import { restaurantDetails } from '@/modules/portal/restaurants';
import { housingDetails } from '@/modules/portal/housing';
import { ticketTiers } from '@/modules/portal/tickets';
import { membershipOf, mobileSession, unauthorized } from '../../_shared';

export const dynamic = 'force-dynamic';

/** One marketplace item with the detail its section needs. */
export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  const { id } = await context.params;
  const membership = await membershipOf(session.userId);
  const [entry] = await db
    .select()
    .from(portalEntries)
    .where(
      and(
        eq(portalEntries.id, id),
        eq(portalEntries.published, true),
        eq(portalEntries.archived, false),
        or(
          isNull(portalEntries.targetUniversityId),
          membership ? eq(portalEntries.targetUniversityId, membership.universityId) : undefined,
        ),
      ),
    )
    .limit(1);
  if (!entry) return Response.json({ message: 'هذا العنصر غير متاح.' }, { status: 404 });
  const [publisher] = await db
    .select({ name: user.name })
    .from(user)
    .where(eq(user.id, entry.authorId))
    .limit(1);
  const restaurant = restaurantDetails(entry.restaurantDetails);
  const housing = housingDetails(entry.housingDetails);
  return Response.json({
    item: {
      id: entry.id,
      kind: entry.kind,
      title: entry.title,
      description: entry.description,
      category: entry.category,
      imageUrl: entry.imageUrl,
      imageUrls: entry.imageUrls,
      priceMinor: entry.priceMinor,
      location: entry.location,
      capacity: entry.capacity,
      closesAt: entry.closesAt ? entry.closesAt.toISOString() : null,
      startsAt: entry.startsAt ? entry.startsAt.toISOString() : null,
      publisherName: publisher?.name ?? '',
      ticketType: entry.ticketType,
      ticketTiers: ticketTiers(entry.ticketTiers, entry.priceMinor),
      restaurant: {
        open: restaurant.open,
        delivery: restaurant.delivery,
        hours: restaurant.hours,
        phone: restaurant.phone,
        menu: restaurant.menu,
      },
      housing: {
        type: housing.type,
        audience: housing.audience,
        rooms: housing.rooms,
        beds: housing.beds,
        residents: housing.residents,
        furnished: housing.furnished,
        cooling: housing.cooling,
        water: housing.water,
        gas: housing.gas,
        electricity: housing.electricity,
        wifi: housing.wifi,
        deposit: housing.deposit,
        serviceFee: housing.serviceFee,
      },
    },
  });
}
