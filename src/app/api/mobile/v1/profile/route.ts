import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { studentProfiles, universities, user } from '@/db/schema';
import { membershipOf, mobileSession, unauthorized } from '../_shared';

export const dynamic = 'force-dynamic';

/** My data: the same fields the site's profile page edits. */
export async function GET(request: Request) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  const [person] = await db
    .select({ name: user.name, email: user.email, studentCode: user.studentCode, gender: user.gender })
    .from(user)
    .where(eq(user.id, session.userId))
    .limit(1);
  if (!person) return unauthorized();
  const membership = await membershipOf(session.userId);
  let universityName = '';
  if (membership) {
    const [university] = await db
      .select({ name: universities.name })
      .from(universities)
      .where(eq(universities.id, membership.universityId))
      .limit(1);
    universityName = university?.name ?? '';
  }
  const [profile] = await db
    .select()
    .from(studentProfiles)
    .where(eq(studentProfiles.userId, session.userId))
    .limit(1);
  return Response.json({
    profile: {
      name: person.name,
      email: person.email,
      studentCode: person.studentCode ?? '',
      gender: person.gender ?? '',
      phone: profile?.phone ?? '',
      department: profile?.department ?? '',
      level: profile?.level ?? '',
      universityName,
      facultyName: membership?.faculty ?? '',
      membershipStatus: membership?.status ?? '',
    },
  });
}

/** Saves the phone and the academic details. */
export async function PATCH(request: Request) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  let body: { phone?: string; department?: string; level?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return Response.json({ message: 'بيانات غير صحيحة.' }, { status: 400 });
  }
  const phone = (body.phone ?? '').trim().slice(0, 20);
  const department = (body.department ?? '').trim().slice(0, 120);
  const level = (body.level ?? '').trim().slice(0, 40);
  if (phone && !/^[+0-9 ()-]{6,20}$/.test(phone))
    return Response.json({ message: 'أدخل رقم هاتف صحيحًا.' }, { status: 400 });
  await db
    .insert(studentProfiles)
    .values({ userId: session.userId, phone, department, level, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: studentProfiles.userId,
      set: { phone, department, level, updatedAt: new Date() },
    });
  return Response.json({ ok: true });
}
