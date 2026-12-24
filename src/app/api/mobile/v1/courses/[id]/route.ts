import { and, asc, eq, inArray } from 'drizzle-orm';
import { db } from '@/db';
import { courses, resourceProgress, resources } from '@/db/schema';
import { membershipOf, mobileSession, unauthorized } from '../../_shared';

export const dynamic = 'force-dynamic';

/** One course with its lectures, files and assignments. */
export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  const { id } = await context.params;
  const membership = await membershipOf(session.userId);
  const [course] = await db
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
        eq(courses.id, id),
        eq(courses.published, true),
        membership ? eq(courses.universityId, membership.universityId) : undefined,
      ),
    )
    .limit(1);
  if (!course) return Response.json({ message: 'المقرر غير متاح.' }, { status: 404 });
  const rows = await db
    .select({
      id: resources.id,
      title: resources.title,
      kind: resources.kind,
      body: resources.body,
      url: resources.url,
      dueAt: resources.dueAt,
      position: resources.position,
    })
    .from(resources)
    .where(eq(resources.courseId, course.id))
    .orderBy(asc(resources.position));
  const done = rows.length
    ? await db
        .select({ resourceId: resourceProgress.resourceId })
        .from(resourceProgress)
        .where(
          and(
            eq(resourceProgress.userId, session.userId),
            inArray(
              resourceProgress.resourceId,
              rows.map((row) => row.id),
            ),
          ),
        )
    : [];
  const doneIds = new Set(done.map((row) => row.resourceId));
  const lectures = rows.filter((row) => row.kind === 'lecture' || row.kind === 'video');
  return Response.json({
    course: {
      ...course,
      lectureCount: lectures.length,
      completedCount: lectures.filter((row) => doneIds.has(row.id)).length,
      resources: rows.map((row) => ({
        id: row.id,
        title: row.title,
        kind: row.kind,
        body: row.body,
        url: row.url,
        dueAt: row.dueAt ? row.dueAt.toISOString() : null,
        done: doneIds.has(row.id),
      })),
    },
  });
}
