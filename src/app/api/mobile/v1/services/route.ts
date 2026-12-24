import { and, desc, eq, isNull, or, sql } from 'drizzle-orm';
import { db } from '@/db';
import { portalEntries } from '@/db/schema';
import { membershipOf, mobileSession, unauthorized } from '../_shared';

export const dynamic = 'force-dynamic';

const doorKinds: Record<string, string> = {
  link: 'service',
  volunteer: 'volunteer',
  team: 'team',
  poll: 'poll',
};

/** Student service entries, filtered by the door they belong to. */
export async function GET(request: Request) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  const url = new URL(request.url);
  const door = url.searchParams.get('door') ?? '';
  const kind = doorKinds[door] ?? 'service';
  const membership = await membershipOf(session.userId);
  const rows = await db
    .select()
    .from(portalEntries)
    .where(
      and(
        eq(portalEntries.kind, kind),
        eq(portalEntries.published, true),
        eq(portalEntries.archived, false),
        door === 'link' ? sql`${portalEntries.opportunityType} <> ''` : undefined,
        or(
          isNull(portalEntries.targetUniversityId),
          membership ? eq(portalEntries.targetUniversityId, membership.universityId) : undefined,
        ),
        or(
          isNull(portalEntries.targetFacultyId),
          membership?.facultyId ? eq(portalEntries.targetFacultyId, membership.facultyId) : undefined,
        ),
      ),
    )
    .orderBy(desc(portalEntries.createdAt))
    .limit(40);
  return Response.json({
    services: rows.map((row) => ({
      id: row.id,
      title: row.title,
      description: row.description.slice(0, 200),
      kind: row.kind,
      category: row.category,
      provider: row.provider,
      location: row.location,
      opportunityType: row.opportunityType,
      startsAt: row.startsAt ? row.startsAt.toISOString() : null,
      closesAt: row.closesAt ? row.closesAt.toISOString() : null,
    })),
  });
}
