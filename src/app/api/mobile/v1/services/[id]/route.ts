import { and, eq, isNull, or } from 'drizzle-orm';
import { db } from '@/db';
import { portalEntries } from '@/db/schema';
import { membershipOf, mobileSession, unauthorized } from '../../_shared';

export const dynamic = 'force-dynamic';

/** One service entry with everything the app shows about it. */
export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  const { id } = await context.params;
  const membership = await membershipOf(session.userId);
  const [row] = await db
    .select()
    .from(portalEntries)
    .where(
      and(
        eq(portalEntries.id, id),
        eq(portalEntries.published, true),
        or(
          isNull(portalEntries.targetUniversityId),
          membership ? eq(portalEntries.targetUniversityId, membership.universityId) : undefined,
        ),
      ),
    )
    .limit(1);
  if (!row) return Response.json({ message: 'هذه الخدمة غير متاحة.' }, { status: 404 });
  return Response.json({
    service: {
      id: row.id,
      title: row.title,
      description: row.description,
      kind: row.kind,
      category: row.category,
      provider: row.provider,
      requirements: row.requirements,
      location: row.location,
      opportunityType: row.opportunityType,
      startsAt: row.startsAt ? row.startsAt.toISOString() : null,
      closesAt: row.closesAt ? row.closesAt.toISOString() : null,
      capacity: row.capacity,
    },
  });
}
