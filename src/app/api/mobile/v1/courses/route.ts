import { and, asc, count, eq, inArray, sql } from 'drizzle-orm';
import { db } from '@/db';
import { courses, resources, savedCourses } from '@/db/schema';
import { membershipOf, mobileSession, unauthorized } from '../_shared';

export const dynamic = 'force-dynamic';

/** The student's courses: his saved ones, else his university's published courses. */
export async function GET(request: Request) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  const membership = await membershipOf(session.userId);
  const saved = await db
    .select({ courseId: savedCourses.courseId })
    .from(savedCourses)
    .where(eq(savedCourses.userId, session.userId));
  const savedIds = saved.map((row) => row.courseId);
  const rows = await db
    .select({
      id: courses.id,
      title: courses.title,
      code: courses.code,
      instructor: courses.instructor,
      category: courses.category,
      description: courses.description,
    })
    .from(courses)
    .where(
      and(
        eq(courses.published, true),
        membership ? eq(courses.universityId, membership.universityId) : undefined,
        savedIds.length ? inArray(courses.id, savedIds) : undefined,
      ),
    )
    .orderBy(asc(courses.title))
    .limit(60);
  const ids = rows.map((row) => row.id);
  const counts = ids.length
    ? await db
        .select({
          courseId: resources.courseId,
          total: count(),
          lectures: sql<number>`count(*) filter (where ${resources.kind} in ('lecture', 'video'))`,
        })
        .from(resources)
        .where(inArray(resources.courseId, ids))
        .groupBy(resources.courseId)
    : [];
  const byCourse = new Map(counts.map((row) => [row.courseId, row]));
  return Response.json({
    courses: rows.map((row) => ({
      ...row,
      resourceCount: Number(byCourse.get(row.id)?.total ?? 0),
      lectureCount: Number(byCourse.get(row.id)?.lectures ?? 0),
    })),
  });
}
