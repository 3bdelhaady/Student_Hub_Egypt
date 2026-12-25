import { pgTable, text, timestamp, primaryKey, index } from 'drizzle-orm/pg-core';
import { user } from './identity';

/** The entity whose newsletters a student follows: university, faculty, a student
 *  organization (union or activity) or an institution that publishes notices. */
export const newsletterSubscriptions = pgTable(
  'newsletter_subscriptions',
  {
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    entityType: text('entity_type', {
      enum: ['university', 'faculty', 'organization', 'institution'],
    }).notNull(),
    entityId: text('entity_id').notNull(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.entityType, t.entityId] }),
    index('newsletter_subscriptions_owner_idx').on(t.userId),
  ],
);
