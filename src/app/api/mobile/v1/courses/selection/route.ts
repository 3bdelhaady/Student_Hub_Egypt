import { and, asc, eq, inArray } from 'drizzle-orm';
import { db } from '@/db';
import { courses, savedCourses, user } from '@/db/schema';
import { studentCourseScopeSql } from '@/modules/agent-academic/queries';
import { membershipOf, mobileSession, unauthorized } from '../../_shared';

export const dynamic = 'force-dynamic';

/** Every course the student may add, with the ones already in his list. */
export async function GET(request: Request) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  const membership = await membershipOf(session.userId);
  const rows = await db
    .select({
      id: courses.id,
      title: courses.title,
      code: courses.code,
      instructor: courses.instructor,
      category: courses.category,
    })
    .from(courses)
    .where(and(eq(courses.published, true), studentCourseScopeSql(membership)))
    .orderBy(asc(courses.title))
    .limit(300);
  const saved = await db
    .select({ courseId: savedCourses.courseId })
    .from(savedCourses)
    .where(eq(savedCourses.userId, session.userId));
  const savedIds = new Set(saved.map((row) => row.courseId));
  const list = rows.map((row) => ({ ...row, saved: savedIds.has(row.id) }));
  return Response.json({
    courses: list,
    savedCount: list.filter((row) => row.saved).length,
  });
}

function idList(value: unknown): string[] | null {
  if (!Array.isArray(value) || value.length > 500) return null;
  if (!value.every((item) => typeof item === 'string' && item.length > 0 && item.length <= 150))
    return null;
  return [...new Set(value as string[])].sort();
}

/** Replaces the student's course list with the one he just confirmed. */
export async function POST(request: Request) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  const membership = await membershipOf(session.userId);
  const body = (await request.json().catch(() => null)) as
    | { courseIds?: unknown; previousIds?: unknown }
    | null;
  const selected = idList(body?.courseIds);
  const previous = idList(body?.previousIds);
  if (!selected || !previous)
    return Response.json(
      { message: 'تعذر قراءة اختيار المقررات، أعد المحاولة.' },
      { status: 400 },
    );
  const result = await db.transaction(async (tx) => {
    await tx.select({ id: user.id }).from(user).where(eq(user.id, session.userId)).for('update');
    const published = await tx
      .select({ id: courses.id })
      .from(courses)
      .where(and(eq(courses.published, true), studentCourseScopeSql(membership)));
    const valid = new Set(published.map((row) => row.id));
    if (selected.some((id) => !valid.has(id))) return 'invalid' as const;
    const current = await tx
      .select({ id: savedCourses.courseId })
      .from(savedCourses)
      .innerJoin(courses, eq(savedCourses.courseId, courses.id))
      .where(
        and(
          eq(savedCourses.userId, session.userId),
          eq(courses.published, true),
          studentCourseScopeSql(membership),
        ),
      );
    if (JSON.stringify(current.map((row) => row.id).sort()) !== JSON.stringify(previous))
      return 'stale' as const;
    const visible = published.map((row) => row.id);
    if (visible.length)
      await tx
        .delete(savedCourses)
        .where(
          and(eq(savedCourses.userId, session.userId), inArray(savedCourses.courseId, visible)),
        );
    if (selected.length)
      await tx
        .insert(savedCourses)
        .values(
          selected.map((courseId) => ({
            id: crypto.randomUUID(),
            userId: session.userId,
            courseId,
          })),
        );
    return 'saved' as const;
  });
  if (result === 'invalid')
    return Response.json(
      { message: 'أحد المقررات لم يعد متاحًا، أعد تحميل الصفحة قبل الحفظ.' },
      { status: 409 },
    );
  if (result === 'stale')
    return Response.json(
      {
        message:
          'تغيّرت قائمتك في صفحة أخرى، أعد تحميل الصفحة لمراجعة القائمة الحالية قبل حفظ تغييراتك.',
      },
      { status: 409 },
    );
  return Response.json({ savedCount: selected.length });
}
