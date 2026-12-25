import { and, asc, eq, sql } from 'drizzle-orm';
import { db } from '@/db';
import { personalLearningCourses as courses, personalLearningResources as resources } from '@/db/schema';
import { personalResourceInput } from '@/modules/personal-learning/policy';
import { mobileSession, unauthorized } from '../../_shared';

export const dynamic = 'force-dynamic';

type Params = { params: Promise<{ id: string }> };

async function ownedCourse(userId: string, id: string) {
  const [course] = await db
    .select()
    .from(courses)
    .where(and(eq(courses.id, id), eq(courses.userId, userId)))
    .limit(1);
  return course ?? null;
}

/** One learning course with its resources. */
export async function GET(request: Request, context: Params) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  const { id } = await context.params;
  const course = await ownedCourse(session.userId, id);
  if (!course) return Response.json({ message: 'هذه الدورة غير متاحة.' }, { status: 404 });
  const items = await db
    .select()
    .from(resources)
    .where(eq(resources.courseId, course.id))
    .orderBy(asc(resources.position), asc(resources.createdAt), asc(resources.id));
  return Response.json({
    course: {
      id: course.id,
      title: course.title,
      description: course.description,
      status: course.status,
    },
    resources: items.map((item) => ({
      id: item.id,
      title: item.title,
      body: item.body,
      url: item.url,
      done: item.completedAt !== null,
    })),
  });
}

/** Adds a resource to one of the student's courses. */
export async function POST(request: Request, context: Params) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  const { id } = await context.params;
  const course = await ownedCourse(session.userId, id);
  if (!course) return Response.json({ message: 'هذه الدورة غير متاحة.' }, { status: 404 });
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const parsed = personalResourceInput.safeParse({
    title: body?.title ?? '',
    body: body?.body ?? '',
    url: body?.url ?? '',
  });
  if (!parsed.success)
    return Response.json(
      { message: 'اكتب اسم المورد، وضيف ملاحظة أو رابط HTTPS صحيح.' },
      { status: 400 },
    );
  const [last] = await db
    .select({ position: sql<number>`coalesce(max(${resources.position}), -1)::int` })
    .from(resources)
    .where(eq(resources.courseId, course.id));
  const resourceId = crypto.randomUUID();
  await db.insert(resources).values({
    ...parsed.data,
    id: resourceId,
    courseId: course.id,
    position: Number(last?.position ?? -1) + 1,
  });
  await db.update(courses).set({ updatedAt: new Date() }).where(eq(courses.id, course.id));
  return Response.json({
    resource: {
      id: resourceId,
      title: parsed.data.title,
      body: parsed.data.body,
      url: parsed.data.url,
      done: false,
    },
  });
}

/** Marks a resource done, undoes it, or deletes it. */
export async function PATCH(request: Request, context: Params) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  const { id } = await context.params;
  const course = await ownedCourse(session.userId, id);
  if (!course) return Response.json({ message: 'هذه الدورة غير متاحة.' }, { status: 404 });
  const body = (await request.json().catch(() => null)) as
    | { resourceId?: unknown; operation?: unknown }
    | null;
  const resourceId = typeof body?.resourceId === 'string' ? body.resourceId : '';
  const operation = body?.operation;
  if (!resourceId || (operation !== 'complete' && operation !== 'undo' && operation !== 'delete'))
    return Response.json({ message: 'طلب غير صالح.' }, { status: 400 });
  const predicate = and(eq(resources.id, resourceId), eq(resources.courseId, course.id));
  const changed =
    operation === 'delete'
      ? await db.delete(resources).where(predicate).returning({ id: resources.id })
      : await db
          .update(resources)
          .set({ completedAt: operation === 'complete' ? new Date() : null })
          .where(predicate)
          .returning({ id: resources.id });
  if (!changed.length) return Response.json({ message: 'هذا المورد غير موجود.' }, { status: 404 });
  await db.update(courses).set({ updatedAt: new Date() }).where(eq(courses.id, course.id));
  return Response.json({ ok: true });
}
