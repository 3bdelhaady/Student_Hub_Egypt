import { and, eq } from 'drizzle-orm';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import { memberships } from '@/db/schema';

export type MobileSession = {
  userId: string;
  name: string;
  email: string;
};

/** Resolves the caller from the Authorization: Bearer header. */
export async function mobileSession(request: Request): Promise<MobileSession | null> {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return null;
  return { userId: session.user.id, name: session.user.name, email: session.user.email };
}

export function unauthorized() {
  return Response.json({ message: 'الجلسة منتهية، سجّل الدخول من جديد.', code: 'UNAUTHORIZED' }, { status: 401 });
}

export async function membershipOf(userId: string) {
  const [row] = await db
    .select()
    .from(memberships)
    .where(and(eq(memberships.userId, userId)))
    .limit(1);
  return row;
}
