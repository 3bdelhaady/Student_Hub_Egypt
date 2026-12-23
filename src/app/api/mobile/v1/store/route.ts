import { and, desc, eq, inArray, isNull, or } from 'drizzle-orm';
import { db } from '@/db';
import { portalEntries } from '@/db/schema';
import { membershipOf, mobileSession, unauthorized } from '../_shared';

export const dynamic = 'force-dynamic';

const commerceKinds = ['product', 'housing', 'restaurant', 'ticket'] as const;
const labels: Record<string, string> = {
  product: 'أدوات ومستلزمات',
  housing: 'سكن طلابي',
  restaurant: 'مطاعم وكافيهات',
  ticket: 'تذاكر وفعاليات',
};

/** Marketplace items the student is allowed to see. */
export async function GET(request: Request) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  const url = new URL(request.url);
  const kind = url.searchParams.get('kind');
  const limit = Math.min(Number(url.searchParams.get('limit') ?? '30') || 30, 60);
  const membership = await membershipOf(session.userId);
  const kinds = kind && (commerceKinds as readonly string[]).includes(kind) ? [kind] : [...commerceKinds];
  const rows = await db
    .select({
      id: portalEntries.id,
      kind: portalEntries.kind,
      title: portalEntries.title,
      description: portalEntries.description,
      priceMinor: portalEntries.priceMinor,
      location: portalEntries.location,
      imageUrl: portalEntries.imageUrl,
      ticketType: portalEntries.ticketType,
      createdAt: portalEntries.createdAt,
    })
    .from(portalEntries)
    .where(
      and(
        inArray(portalEntries.kind, kinds),
        eq(portalEntries.published, true),
        eq(portalEntries.archived, false),
        process.env.VERCEL ? eq(portalEntries.demo, false) : undefined,
        or(isNull(portalEntries.targetUniversityId), membership ? eq(portalEntries.targetUniversityId, membership.universityId) : undefined),
        or(
          isNull(portalEntries.targetFacultyId),
          membership?.facultyId ? eq(portalEntries.targetFacultyId, membership.facultyId) : undefined,
        ),
      ),
    )
    .orderBy(desc(portalEntries.createdAt))
    .limit(limit);
  return Response.json({
    items: rows.map((row) => ({
      id: row.id,
      kind: row.kind,
      title: row.title,
      subtitle: row.description.slice(0, 120),
      priceMinor: row.priceMinor,
      location: row.location,
      imageUrl: row.imageUrl,
      badge: labels[row.kind] ?? '',
    })),
  });
}
