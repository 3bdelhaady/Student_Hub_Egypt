import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { certificateRecords } from '@/db/schema';
import { mobileSession, unauthorized } from '../_shared';

export const dynamic = 'force-dynamic';

/** Verifies a certificate by its full serial, the same check the site runs. */
export async function POST(request: Request) {
  const session = await mobileSession(request);
  if (!session) return unauthorized();
  let body: { serial?: string };
  try {
    body = (await request.json()) as { serial?: string };
  } catch {
    return Response.json({ message: 'أدخل السيريال الكامل.' }, { status: 400 });
  }
  const serial = (body.serial ?? '').trim().toUpperCase().slice(0, 120);
  if (serial.length < 6)
    return Response.json({ message: 'أدخل السيريال الكامل للشهادة.' }, { status: 400 });
  const [record] = await db
    .select({
      recipientName: certificateRecords.recipientName,
      certificateTitle: certificateRecords.certificateTitle,
      issuedOn: certificateRecords.issuedOn,
      serial: certificateRecords.serial,
    })
    .from(certificateRecords)
    .where(
      and(
        eq(certificateRecords.serial, serial),
        eq(certificateRecords.published, true),
        eq(certificateRecords.deleted, false),
      ),
    )
    .limit(1);
  if (!record) return Response.json({ found: false });
  return Response.json({ found: true, certificate: record });
}
