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
import { membershipOf, mobileSession, unauthorized } from '../_shared';

export const dynamic = 'force-dynamic';


type EntityType = 'university' | 'faculty' | 'department' | 'organization' | 'institution';
type Entity = { type: EntityType; id: string; name: string };

/** The entities a student can follow. */
async function entitiesFor(userId: string): Promise<Entity[]> {
  const list: Entity[] = [];
  const membership = await membershipOf(userId);
  if (!membership) return list;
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
  if (institution) list.push({ type: 'department', id: 'student_affairs', name: 'شؤون الطلاب' });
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
    .select({ id: institutions.id, name: institutions.name })
    .from(institutions)
    .innerJoin(institutionContent, eq(institutionContent.institutionId, institutions.id))
    .where(and(eq(institutionContent.published, true), eq(institutions.active, true)));
  const seen = new Set<string>();
  for (const publisher of publishers) {
    if (seen.has(publisher.id)) continue;
    seen.add(publisher.id);
    list.push({ type: 'institution', id: publisher.id, name: publisher.name });
  }
  return list;
}

/** The student's newsletters: the university's published posts. */
export async function GET(request: Request) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  const membership = await membershipOf(session.userId);
  const rows = await db
    .select()
    .from(posts)
    .where(eq(posts.published, true))
    .orderBy(desc(posts.createdAt))
    .limit(40);
  const [university] = membership
    ? await db
        .select({ id: universities.id, name: universities.name })
        .from(universities)
        .where(eq(universities.id, membership.universityId))
        .limit(1)
    : [];
  const noticesItems: {
    id: string;
    title: string;
    excerpt: string;
    body: string;
    kind: string;
    category: string;
    createdAt: Date;
    entityType: string;
    entityId: string;
    entityName: string;
  }[] = [];

  if (membership && membership.status === 'active') {
    const notices = await db
      .select({ post: institutionContent, institution: institutions.name })
      .from(institutionContent)
      .innerJoin(institutions, eq(institutionContent.institutionId, institutions.id))
      .where(
        and(
          eq(institutionContent.published, true),
          eq(institutions.active, true),
          or(
            eq(institutionContent.department, 'private_sector'),
            and(
              eq(institutionContent.universityId, membership.universityId),
              membership.facultyId
                ? or(
                    eq(institutionContent.facultyId, membership.facultyId),
                    isNull(institutionContent.facultyId),
                  )
                : isNull(institutionContent.facultyId),
            ),
          ),
        ),
      )
      .orderBy(desc(institutionContent.createdAt))
      .limit(60);
    for (const row of notices) {
      let type = 'institution';
      let entityId = row.post.institutionId;
      if (row.post.organizationId) {
        type = 'organization';
        entityId = row.post.organizationId;
      } else if (row.post.department === 'student_affairs') {
        type = 'department';
        entityId = 'student_affairs';
      } else if (row.post.facultyId) {
        type = 'faculty';
        entityId = row.post.facultyId;
      }
      noticesItems.push({
        id: row.post.id,
        title: row.post.title,
        excerpt: row.post.body.slice(0, 160),
        body: row.post.body,
        kind: 'news',
        category: row.post.department === 'private_sector' ? 'مؤسسة' : '',
        createdAt: row.post.createdAt,
        entityType: type,
        entityId,
        entityName: row.institution,
      });
    }
  }
  const newsletters = [
    ...rows
      .filter((row) => !membership || row.universityId === membership.universityId)
      .map((row) => ({
        id: row.id,
        title: row.title,
        excerpt: row.excerpt,
        body: row.body,
        kind: row.kind,
        category: row.category,
        createdAt: row.createdAt,
        entityType: 'university',
        entityId: row.universityId,
        entityName: university?.name ?? '',
      })),
    ...noticesItems,
  ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  const subscriptions = await db
    .select({
      entityType: newsletterSubscriptions.entityType,
      entityId: newsletterSubscriptions.entityId,
    })
    .from(newsletterSubscriptions)
    .where(eq(newsletterSubscriptions.userId, session.userId));
  return Response.json({
    newsletters,
    entities: await entitiesFor(session.userId),
    subscriptions,
  });
}

/** Follows or unfollows one entity. */
export async function POST(request: Request) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  let payload: { entityType?: string; entityId?: string; subscribed?: boolean };
  try {
    payload = (await request.json()) as { entityType?: string; entityId?: string; subscribed?: boolean };
  } catch {
    return Response.json({ message: 'تعذر قراءة الطلب.' }, { status: 400 });
  }
  const wantedId = String(payload.entityId ?? '');
  const wantedType = String(payload.entityType ?? '');
  const entity = (await entitiesFor(session.userId)).find(
    (candidate) => candidate.id === wantedId && candidate.type === wantedType,
  );
  if (!entity) return Response.json({ message: 'الجهة غير متاحة.' }, { status: 400 });
  if (payload.subscribed === false)
    await db
      .delete(newsletterSubscriptions)
      .where(
        and(
          eq(newsletterSubscriptions.userId, session.userId),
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
