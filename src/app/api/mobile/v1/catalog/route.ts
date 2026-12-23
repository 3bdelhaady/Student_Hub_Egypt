import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { faculties, universities } from '@/db/schema';

export const dynamic = 'force-dynamic';

/** The same university/faculty lists the site's registration form offers. */
export async function GET() {
  const [universityRows, facultyRows] = await Promise.all([
    db
      .select({ id: universities.id, name: universities.name })
      .from(universities)
      .orderBy(asc(universities.name)),
    db
      .select({ id: faculties.id, name: faculties.name, universityId: faculties.universityId })
      .from(faculties)
      .where(eq(faculties.active, true))
      .orderBy(asc(faculties.name)),
  ]);
  return Response.json({ universities: universityRows, faculties: facultyRows });
}
