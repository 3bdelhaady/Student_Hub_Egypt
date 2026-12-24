import { and, asc, desc, eq, isNull, or, sql } from 'drizzle-orm';
import { db } from '@/db';
import { portalEntries } from '@/db/schema';
import { membershipOf, mobileSession, unauthorized } from '../_shared';

export const dynamic = 'force-dynamic';

const commerceKinds = ['product', 'housing', 'restaurant', 'ticket'] as const;

const ticketTypes: Record<string, string> = {
  concert: 'حفلة غنائية',
  graduation: 'حفلة تخرج',
  standup: 'حفلة ستاند أب كوميدي',
  trip: 'رحلة',
};

const housingTypes: Record<string, string> = {
  apartment: 'شقة',
  room: 'غرفة',
  bed: 'سرير',
  studio: 'استوديو',
  villa: 'فيلا',
};

/** Marketplace items for one section, with the filter values that section offers. */
export async function GET(request: Request) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  const url = new URL(request.url);
  const kindParam = url.searchParams.get('kind') ?? 'product';
  const kind = (commerceKinds as readonly string[]).includes(kindParam) ? kindParam : 'product';
  const q = (url.searchParams.get('q') ?? '').trim().slice(0, 80);
  const category = (url.searchParams.get('category') ?? '').trim();
  const ticketType = (url.searchParams.get('ticketType') ?? '').trim();
  const housingType = (url.searchParams.get('housingType') ?? '').trim();
  const sort = url.searchParams.get('sort') ?? 'newest';
  const limit = Math.min(Number(url.searchParams.get('limit') ?? '40') || 40, 60);
  const membership = await membershipOf(session.userId);
  const base = and(
    eq(portalEntries.kind, kind),
    eq(portalEntries.published, true),
    eq(portalEntries.archived, false),
    or(
      isNull(portalEntries.targetUniversityId),
      membership ? eq(portalEntries.targetUniversityId, membership.universityId) : undefined,
    ),
    or(
      isNull(portalEntries.targetFacultyId),
      membership?.facultyId ? eq(portalEntries.targetFacultyId, membership.facultyId) : undefined,
    ),
  );
  const rows = await db
    .select()
    .from(portalEntries)
    .where(
      and(
        base,
        q ? sql`(${portalEntries.title} ILIKE ${'%' + q + '%'} OR ${portalEntries.description} ILIKE ${'%' + q + '%'})` : undefined,
        category ? eq(portalEntries.category, category) : undefined,
        kind === 'ticket' && ticketType ? eq(portalEntries.ticketType, ticketType) : undefined,
        kind === 'housing' && housingType
          ? sql`${portalEntries.housingDetails}->>'type' = ${housingType}`
          : undefined,
      ),
    )
    .orderBy(
      sort === 'price-asc'
        ? asc(portalEntries.priceMinor)
        : sort === 'price-desc'
          ? desc(portalEntries.priceMinor)
          : desc(portalEntries.createdAt),
    )
    .limit(limit);
  const facets = await db
    .select({ category: portalEntries.category })
    .from(portalEntries)
    .where(base)
    .groupBy(portalEntries.category);
  return Response.json({
    items: rows.map((row) => ({
      id: row.id,
      kind: row.kind,
      title: row.title,
      subtitle: row.description.slice(0, 120),
      description: row.description,
      category: row.category,
      priceMinor: row.priceMinor,
      location: row.location,
      imageUrl: row.imageUrl,
      ticketType: row.ticketType,
      capacity: row.capacity,
      closesAt: row.closesAt ? row.closesAt.toISOString() : null,
      startsAt: row.startsAt ? row.startsAt.toISOString() : null,
    })),
    facets: {
      categories: facets.map((row) => row.category).filter((value) => value.length > 0),
      ticketTypes: kind === 'ticket' ? Object.entries(ticketTypes).map(([id, title]) => ({ id, title })) : [],
      housingTypes: kind === 'housing' ? Object.entries(housingTypes).map(([id, title]) => ({ id, title })) : [],
    },
  });
}
