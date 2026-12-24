import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { posts } from '@/db/schema';
import { mobileSession, unauthorized } from '../../_shared';

export const dynamic = 'force-dynamic';

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  const { id } = await context.params;
  const [row] = await db.select().from(posts).where(eq(posts.id, id)).limit(1);
  if (!row || !row.published)
    return Response.json({ message: 'هذه النشرة غير متاحة.' }, { status: 404 });
  return Response.json({
    newsletter: {
      id: row.id,
      title: row.title,
      excerpt: row.excerpt,
      body: row.body,
      kind: row.kind,
      category: row.category,
      createdAt: row.createdAt.toISOString(),
    },
  });
}
