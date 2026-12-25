import { desc, eq, sql } from 'drizzle-orm';
import { db } from '@/db';
import { personalLearningCourses as courses, personalLearningResources as resources } from '@/db/schema';
import { personalCourseInput } from '@/modules/personal-learning/policy';
import { mobileSession, unauthorized } from '../_shared';

export const dynamic = 'force-dynamic';

/** مركز التعلم: the student's own learning courses and how far he got. */
export async function GET(request: Request) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  const rows = await db
    .select({
      id: courses.id,
      title: courses.title,
      description: courses.description,
      status: courses.status,
      total: sql<number>`count(${resources.id})::int`,
      completed: sql<number>`count(${resources.completedAt})::int`,
    })
    .from(courses)
    .leftJoin(resources, eq(resources.courseId, courses.id))
    .where(eq(courses.userId, session.userId))
    .groupBy(courses.id)
    .orderBy(desc(courses.updatedAt));
  return Response.json({ courses: rows });
}

/** Creates one of the student's own learning courses. */
export async function POST(request: Request) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const parsed = personalCourseInput.safeParse({
    title: body?.title ?? '',
    description: body?.description ?? '',
    status: body?.status ?? 'active',
  });
  if (!parsed.success)
    return Response.json(
      { message: 'اكتب اسم الدورة (حرفين على الأقل) وراجع الوصف.' },
      { status: 400 },
    );
  const id = crypto.randomUUID();
  await db.insert(courses).values({ id, userId: session.userId, ...parsed.data });
  return Response.json({
    course: {
      id,
      title: parsed.data.title,
      description: parsed.data.description,
      status: parsed.data.status,
      total: 0,
      completed: 0,
    },
  });
}
