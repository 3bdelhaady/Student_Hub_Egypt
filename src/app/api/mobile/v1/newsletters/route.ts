import { and, desc, eq, isNull, or } from 'drizzle-orm';
import { db } from '@/db';
import {
  faculties,
  institutions,
  institutionContent,
  newsletterSubscriptions,
  posts,
  studentOrganizations,
  universities,
} from '@/db/schema';
import { studentInstitutionScopeSql } from '@/modules/portal/queries';
import { membershipOf, mobileSession, unauthorized } from '../_shared';

export const dynamic = 'force-dynamic';

type Entity = {
  type: 'university' | 'faculty' | 'department' | 'organization' | 'institution';
  id: string;
  name: string;
};

/** The university, the faculty, the student union and activities, and every
 *  institution that publishes notices — the entities a student can follow. */
async function entitiesFor(userId: string) {
  const membership = await membershipOf(userId);
  if (!membership) return [] as Entity[];
  const list: Entity[] = [];
  const [university] = await db
    .select({ id: universities.id, name: universities.name })
    .from(universities)
    .where(eq(universities.id, membership.universityId))
    .limit(1);
  if (university) list.push({ type: 'university', id: university.id, name: university.name });
  if (membership.facultyId) {
    const [faculty] = await db
      .select({ id: faculties.id, name: faculties.name })
      .from(faculties)
      .where(eq(faculties.id, membership.facultyId))
      .limit(1);
    if (faculty) list.push({ type: 'faculty', id: faculty.id, name: faculty.name });
  }
  const [institution] = await db
    .select({ id: institutions.id })
    .from(institutions)
    .where(
      and(eq(institutions.universityId, membership.universityId), eq(institutions.active, true)),
    )
    .limit(1);
  if (institution)
    list.push({
      type: 'department',
      id: 'student_affairs',
      name: 'شؤون الطلاب',
    });
  const organizations = await db
    .select()
    .from(studentOrganizations)
    .where(
      and(
        eq(studentOrganizations.universityId, membership.universityId),
        eq(studentOrganizations.active, true),
      ),
    );
  for (const organization of organizations) {
    const union = organization.kind === 'student_union';
    if (!union && organization.kind !== 'student_activity') continue;
    if (union && organization.facultyId !== membership.facultyId) continue;
    list.push({
      type: 'organization',
      id: organization.id,
      name: (union ? 'اتحاد الطلاب · ' : 'نشاط طلابي · ') + organization.name,
    });
  }
  const publishers = await db
    .selectDistinct({ id: institutions.id, name: institutions.name })
    .from(institutionContent)
    .innerJoin(institutions, eq(institutionContent.institutionId, institutions.id))
    .where(and(eq(institutionContent.published, true), eq(institutions.active, true)));
  for (const publisher of publishers)
    list.push({ type: 'institution', id: publisher.id, name: publisher.name });
  return list;
}

/** The student's newsletters: public posts plus the notices their scope allows. */
export async function GET(request: Request) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  const membership = await membershipOf(session.userId);
  const [entities, subscriptions, postRows] = await Promise.all([
    entitiesFor(session.userId),
    db
      .select({
        entityType: newsletterSubscriptions.entityType,
        entityId: newsletterSubscriptions.entityId,
      })
      .from(newsletterSubscriptions)
      .where(eq(newsletterSubscriptions.userId, session.userId)),
    db
      .select()
      .from(posts)
      .where(eq(posts.published, true))
      .orderBy(desc(posts.createdAt))
      .limit(40),
  ]);
  const notices =
    membership?.status === 'active'
      ? await db
          .select({ post: institutionContent, institution: institutions.name })
          .from(institutionContent)
          .innerJoin(institutions, eq(institutionContent.institutionId, institutions.id))
          .leftJoin(faculties, eq(institutionContent.facultyId, faculties.id))
          .leftJoin(
            studentOrganizations,
            eq(institutionContent.organizationId, studentOrganizations.id),
          )
          .where(
            and(
              eq(institutionContent.published, true),
              eq(institutions.active, true),
              studentInstitutionScopeSql(membership),
              or(isNull(institutionContent.facultyId), eq(faculties.active, true)),
              or(isNull(institutionContent.organizationId), eq(studentOrganizations.active, true)),
              or(
                eq(institutionContent.department, 'private_sector'),
                and(
                  eq(institutionContent.universityId, membership.universityId),
                  membership.facultyId
                    ? eq(institutionContent.facultyId, membership.facultyId)
                    : isNull(institutionContent.facultyId),
                ),
              ),
            ),
          )
          .orderBy(desc(institutionContent.createdAt))
          .limit(60)
      : [];
  const newsletters = [
    ...postRows
      .filter((row) => !membership || row.universityId === membership.universityId)
      .map((row) => ({
        id: row.id,
        title: row.title,
        excerpt: row.excerpt,
        body: row.body,
        kind: row.kind,
        category: row.category,
        createdAt: row.createdAt,
        entityType: 'university' as const,
        entityId: row.universityId,
        entityName: entities.find((e) => e.type === 'university' && e.id === row.universityId)?.name ?? '',
      })),
    ...notices.map((row) => ({
      id: row.post.id,
      title: row.post.title,
      excerpt: row.post.body.slice(0, 160),
      body: row.post.body,
      kind: 'news',
      category: row.post.department === 'private_sector' ? 'مؤسسة' : '',
      createdAt: row.post.createdAt,
      entityType: row.post.organizationId
        ? ('organization' as const)
        : row.post.department === 'student_affairs'
          ? ('department' as const)
          : row.post.facultyId
            ? ('faculty' as const)
            : ('institution' as const),
      entityId: row.post.organizationId
        ? row.post.organizationId
        : row.post.department === 'student_affairs'
          ? 'student_affairs'
          : row.post.facultyId ?? row.post.institutionId,
      entityName: row.institution,
    })),
  ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  return Response.json({ newsletters, entities, subscriptions });
}

/** Follows or unfollows one entity. */
export async function POST(request: Request) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  let body: { entityType?: string; entityId?: string; subscribed?: boolean };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return Response.json({ message: 'تعذر قراءة الطلب.' }, { status: 400 });
  }
  const entities = await entitiesFor(session.userId);
  const entity = entities.find((e) => e.type === body.entityType && e.id === body.entityId);
  if (!entity) return Response.json({ message: 'الجهة غير متاحة.' }, { status: 400 });
  if (body.subscribed === false)
    await db
      .delete(newsletterSubscriptions)
      .where(
        and(
          eq(newsletterSubscriptions.userId, session.userId),
          eq(newsletterSubscriptions.entityType, entity.type),
          eq(newsletterSubscriptions.entityId, entity.id),
        ),
      );
  else
    await db
      .insert(newsletterSubscriptions)
      .values({ userId: session.userId, entityType: entity.type, entityId: entity.id })
      .onConflictDoNothing();
  const subscriptions = await db
    .select({
      entityType: newsletterSubscriptions.entityType,
      entityId: newsletterSubscriptions.entityId,
    })
    .from(newsletterSubscriptions)
    .where(eq(newsletterSubscriptions.userId, session.userId));
  return Response.json({ subscriptions });
}
