import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { auditEvents, faculties, memberships, user } from '@/db/schema';
import { membershipOf, mobileSession, unauthorized } from '../_shared';

export const dynamic = 'force-dynamic';

/** Joins the chosen faculty, exactly as the site's membership request does. */
export async function POST(request: Request) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  let body: { universityId?: string; facultyId?: string };
  try {
    body = (await request.json()) as { universityId?: string; facultyId?: string };
  } catch {
    return Response.json({ message: 'بيانات غير صحيحة.' }, { status: 400 });
  }
  const universityId = (body.universityId ?? '').trim();
  const facultyId = (body.facultyId ?? '').trim();
  if (!universityId || !facultyId)
    return Response.json({ message: 'اختر الجامعة والكلية من القوائم المتاحة.' }, { status: 400 });
  const [person] = await db.select().from(user).where(eq(user.id, session.userId)).limit(1);
  if (!person || person.signupKind !== 'student')
    return Response.json({ message: 'هذا الحساب ليس حساب طالب.' }, { status: 403 });
  const existing = await membershipOf(session.userId);
  if (existing)
    return Response.json({ message: 'لديك طلب أو عضوية بالفعل.' }, { status: 409 });
  const [faculty] = await db
    .select()
    .from(faculties)
    .where(
      and(eq(faculties.id, facultyId), eq(faculties.universityId, universityId), eq(faculties.active, true)),
    )
    .limit(1);
  if (!faculty)
    return Response.json({ message: 'اختر الجامعة والكلية من القوائم المتاحة.' }, { status: 400 });
  await db.transaction(async (tx) => {
    await tx.insert(memberships).values({
      id: crypto.randomUUID(),
      userId: session.userId,
      universityId,
      facultyId,
      faculty: faculty.name,
      role: 'student',
      status: 'pending',
    });
    await tx.insert(auditEvents).values({
      id: crypto.randomUUID(),
      actorId: session.userId,
      universityId,
      action: 'membership.requested',
      entityId: session.userId,
    });
  });
  return Response.json({ ok: true });
}
