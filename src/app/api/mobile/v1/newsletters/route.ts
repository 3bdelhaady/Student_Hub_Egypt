import { and, desc, eq, isNull, or } from 'drizzle-orm';
import { db } from '@/db';
import { posts } from '@/db/schema';
import { membershipOf, mobileSession, unauthorized } from '../_shared';

export const dynamic = 'force-dynamic';

/** University news and opportunities, same posts the site publishes. */
export async function GET(request: Request) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  const membership = await membershipOf(session.userId);
  const rows = await db
    .select({
      id: posts.id,
      title: posts.title,
      excerpt: posts.excerpt,
      body: posts.body,
      kind: posts.kind,
      category: posts.category,
      createdAt: posts.createdAt,
    })
    .from(posts)
    .where(
      and(
        eq(posts.published, true),
        or(isNull(posts.universityId), membership ? eq(posts.universityId, membership.universityId) : undefined),
      ),
    )
    .orderBy(desc(posts.createdAt))
    .limit(40);
  return Response.json({
    newsletters: rows.map((row) => ({
      id: row.id,
      title: row.title,
      excerpt: row.excerpt,
      kind: row.kind,
      category: row.category,
      createdAt: row.createdAt.toISOString(),
    })),
  });
}
