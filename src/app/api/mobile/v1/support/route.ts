import { and, desc, eq, sql } from 'drizzle-orm';
import { db } from '@/db';
import {
  faculties,
  institutions,
  portalNotifications,
  portalRequests,
  studentOrganizations,
  supportDestinations,
} from '@/db/schema';
import { membershipOf, mobileSession, unauthorized } from '../_shared';

export const dynamic = 'force-dynamic';

type Recipient = {
  id: string;
  label: string;
  department: string;
  institutionId?: string;
  facultyId?: string;
  organizationId?: string;
};

const adminRecipient: Recipient = {
  id: 'admin',
  label: 'الإدارة · الدعم الفني',
  department: 'admin',
};

/** The entities a student can send a support card to: student affairs, the
 *  faculty's student union, the university's student activities, and admin. */
async function recipientsFor(userId: string): Promise<Recipient[]> {
  const membership = await membershipOf(userId);
  const list: Recipient[] = [];
  if (!membership || membership.role !== 'student' || !membership.facultyId) return [adminRecipient];
  const [faculty] = await db
    .select({ id: faculties.id, name: faculties.name })
    .from(faculties)
    .where(eq(faculties.id, membership.facultyId))
    .limit(1);
  if (!faculty) return [adminRecipient];
  const [institution] = await db
    .select({ id: institutions.id })
    .from(institutions)
    .where(
      and(eq(institutions.universityId, membership.universityId), eq(institutions.active, true)),
    )
    .limit(1);
  if (institution)
    list.push({
      id: 'affairs:' + institution.id + ':' + faculty.id,
      label: 'شؤون الطلاب · ' + faculty.name,
      department: 'student_affairs',
      institutionId: institution.id,
      facultyId: faculty.id,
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
      id: 'org:' + organization.id,
      label:
        (union ? 'اتحاد الطلاب · ' : 'نشاط طلابي · ') +
        organization.name +
        (union ? ' · ' + faculty.name : ''),
      department: organization.kind,
      institutionId: organization.institutionId,
      facultyId: organization.facultyId ?? undefined,
      organizationId: organization.id,
    });
  }
  list.push(adminRecipient);
  return list;
}

/** The student's contact cards with their recipients. */
export async function GET(request: Request) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  const [recipients, rows] = await Promise.all([
    recipientsFor(session.userId),
    db
      .select({
        id: portalRequests.id,
        reference: portalRequests.reference,
        subject: portalRequests.subject,
        status: portalRequests.status,
        createdAt: portalRequests.createdAt,
      })
      .from(portalRequests)
      .where(and(eq(portalRequests.userId, session.userId), eq(portalRequests.kind, 'support')))
      .orderBy(desc(portalRequests.createdAt))
      .limit(30),
  ]);
  return Response.json({ recipients, tickets: rows });
}

/** Opens a contact card. */
export async function POST(request: Request) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  let body: { subject?: string; message?: string; recipientId?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return Response.json({ message: 'تعذر قراءة الطلب.' }, { status: 400 });
  }
  const subject = (body.subject ?? '').trim();
  const message = (body.message ?? '').trim();
  if (subject.length < 3 || subject.length > 160 || message.length < 10 || message.length > 6000)
    return Response.json(
      { message: 'اكتب موضوعًا واضحًا ورسالة من ١٠ أحرف على الأقل.' },
      { status: 400 },
    );
  const recipients = await recipientsFor(session.userId);
  const recipient = recipients.find((r) => r.id === (body.recipientId ?? 'admin')) ?? adminRecipient;
  const [recent] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(portalRequests)
    .where(
      and(
        eq(portalRequests.userId, session.userId),
        sql`${portalRequests.createdAt} > now() - interval '10 minutes'`,
      ),
    );
  if (Number(recent?.count ?? 0) >= 10)
    return Response.json(
      { message: 'أرسلت بطاقات كثيرة في وقت قصير، حاول بعد قليل.' },
      { status: 429 },
    );
  const id = crypto.randomUUID();
  const reference = 'SH-' + crypto.randomUUID().replaceAll('-', '').slice(0, 12).toUpperCase();
  await db.transaction(async (tx) => {
    await tx.insert(portalRequests).values({
      id,
      userId: session.userId,
      kind: 'support',
      subject: subject.slice(0, 160),
      body: message,
      reference,
    });
    if (recipient.department !== 'admin' && recipient.institutionId && recipient.facultyId)
      await tx.insert(supportDestinations).values({
        requestId: id,
        institutionId: recipient.institutionId,
        universityId: (await membershipOf(session.userId))!.universityId,
        facultyId: recipient.facultyId,
        organizationId: recipient.organizationId ?? null,
        department: recipient.department,
        label: recipient.label,
      });
    await tx.insert(portalNotifications).values({
      id: crypto.randomUUID(),
      userId: session.userId,
      title: 'تم استلام بطاقتك',
      body: reference,
      href: '/requests/' + id,
    });
  });
  return Response.json({ id, reference, recipient: recipient.label });
}
