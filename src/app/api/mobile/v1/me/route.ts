import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { universities, user } from '@/db/schema';
import { membershipOf, mobileSession, unauthorized } from '../_shared';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  const [person] = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      gender: user.gender,
      studentCode: user.studentCode,
      signupKind: user.signupKind,
      emailVerified: user.emailVerified,
    })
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
  const active =
    person.signupKind === 'student' ? membership?.status === 'active' : Boolean(membership);
  return Response.json({
    user: {
      id: person.id,
      name: person.name,
      email: person.email,
      gender: person.gender ?? '',
      studentCode: person.studentCode ?? '',
      universityName,
      facultyName: membership?.faculty ?? '',
      membershipStatus: membership?.status ?? '',
      role: membership?.role ?? 'student',
      active,
    },
  });
}
