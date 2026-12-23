import { and, desc, eq, isNull, or } from 'drizzle-orm';
import { db } from '@/db';
import { portalEntries } from '@/db/schema';
import { membershipOf, mobileSession, unauthorized } from '../_shared';

export const dynamic = 'force-dynamic';

/** Student service entries (رابط الطلاب، التطوع، الفرق الأكاديمية ...). */
export async function GET(request: Request) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  const membership = await membershipOf(session.userId);
  const rows = await db
    .select({
      id: portalEntries.id,
      title: portalEntries.title,
      description: portalEntries.description,
      category: portalEntries.category,
    })
    .from(portalEntries)
    .where(
      and(
        eq(portalEntries.kind, 'service'),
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
      ),
    )
    .orderBy(desc(portalEntries.createdAt))
    .limit(40);
  return Response.json({
    services: rows.map((row) => ({
      id: row.id,
      title: row.title,
      description: row.description.slice(0, 160),
      kind: 'service',
    })),
  });
}
