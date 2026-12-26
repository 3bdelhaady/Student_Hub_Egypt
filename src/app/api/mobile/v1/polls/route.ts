import { and, desc, eq, inArray, sql } from 'drizzle-orm';
import { db } from '@/db';
import { pollOptions, pollVotes, portalEntries } from '@/db/schema';
import { canStudentReadEntry } from '@/modules/portal/policy';
import { activeStudentEntryScope } from '@/modules/portal/queries';
import { pollPhase, pollResults } from '@/modules/portal/polls';
import { membershipOf, mobileSession, unauthorized } from '../_shared';

export const dynamic = 'force-dynamic';

type Row = {
  id: string;
  title: string;
  description: string;
  phase: string;
  closesAt: Date | null;
  options: { id: string; label: string; votes: number; percentage: number }[];
  total: number;
  myOptionId: string | null;
};

/** Student Voice: every open poll with its options and the student's vote. */
export async function GET(request: Request) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  const membership = await membershipOf(session.userId);
  const entries = await db
    .select()
    .from(portalEntries)
    .where(
      and(
        eq(portalEntries.kind, 'poll'),
        eq(portalEntries.published, true),
        eq(portalEntries.archived, false),
      ),
    )
    .orderBy(desc(portalEntries.createdAt))
    .limit(30);
  const visible = [];
  for (const entry of entries) {
    if (await canStudentReadEntry(membership, entry, await activeStudentEntryScope(entry, membership)))
      visible.push(entry);
  }
  if (!visible.length) return Response.json({ polls: [] });
  const ids = visible.map((entry) => entry.id);
  const options = await db.select().from(pollOptions).where(inArray(pollOptions.entryId, ids));
  const counts = await db
    .select({ entryId: pollVotes.entryId, optionId: pollVotes.optionId, total: sql<number>`count(*)::int` })
    .from(pollVotes)
    .where(inArray(pollVotes.entryId, ids))
    .groupBy(pollVotes.entryId, pollVotes.optionId);
  const mine = await db
    .select({ entryId: pollVotes.entryId, optionId: pollVotes.optionId })
    .from(pollVotes)
    .where(and(inArray(pollVotes.entryId, ids), eq(pollVotes.userId, session.userId)));
  const polls: Row[] = visible.map((entry) => {
    const entryOptions = options
      .filter((option) => option.entryId === entry.id)
      .map((option) => ({ id: option.id, label: option.label }));
    const results = pollResults(
      entryOptions,
      counts
        .filter((count) => count.entryId === entry.id)
        .map((count) => ({ optionId: count.optionId, total: Number(count.total) })),
    );
    return {
      id: entry.id,
      title: entry.title,
      description: entry.description,
      phase: pollPhase(entry),
      closesAt: entry.closesAt,
      options: results.rows,
      total: results.total,
      myOptionId: mine.find((vote) => vote.entryId === entry.id)?.optionId ?? null,
    };
  });
  return Response.json({ polls });
}

/** Casts one vote. A second vote on the same poll is refused. */
export async function POST(request: Request) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  let payload: { entryId?: string; optionId?: string };
  try {
    payload = (await request.json()) as { entryId?: string; optionId?: string };
  } catch {
    return Response.json({ message: 'تعذر قراءة الطلب.' }, { status: 400 });
  }
  const entryId = String(payload.entryId ?? '');
  const optionId = String(payload.optionId ?? '');
  const membership = await membershipOf(session.userId);
  const [entry] = await db.select().from(portalEntries).where(eq(portalEntries.id, entryId)).limit(1);
  if (
    !entry ||
    entry.kind !== 'poll' ||
    !canStudentReadEntry(membership, entry, await activeStudentEntryScope(entry, membership))
  )
    return Response.json({ message: 'الاستطلاع غير متاح.' }, { status: 404 });
  if (pollPhase(entry) !== 'open')
    return Response.json({ message: 'الاستطلاع مش مفتوح للتصويت دلوقتي.' }, { status: 400 });
  const [option] = await db
    .select()
    .from(pollOptions)
    .where(and(eq(pollOptions.id, optionId), eq(pollOptions.entryId, entryId)))
    .limit(1);
  if (!option) return Response.json({ message: 'الاختيار غير موجود.' }, { status: 400 });
  const [existing] = await db
    .select({ id: pollVotes.id })
    .from(pollVotes)
    .where(and(eq(pollVotes.entryId, entryId), eq(pollVotes.userId, session.userId)))
    .limit(1);
  if (existing)
    return Response.json({ message: 'صوّتت في الاستطلاع ده قبل كده.' }, { status: 409 });
  await db.insert(pollVotes).values({
    id: crypto.randomUUID(),
    entryId,
    optionId,
    userId: session.userId,
  });
  return Response.json({ ok: true, optionId });
}
