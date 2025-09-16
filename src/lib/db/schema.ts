import { pgTable, uuid, text, integer, timestamp, json, varchar } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Users table for NextAuth
export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name'),
  email: text('email').notNull().unique(),
  emailVerified: timestamp('emailVerified', { mode: 'date' }),
  image: text('image'),
  role: text('role').default('user'), // user | admin
});

export const accounts = pgTable('accounts', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('userId').notNull().references(() => users.id, { onDelete: 'cascade' }),
  type: text('type').notNull(),
  provider: text('provider').notNull(),
  providerAccountId: text('providerAccountId').notNull(),
  refresh_token: text('refresh_token'),
  access_token: text('access_token'),
  expires_at: integer('expires_at'),
  token_type: text('token_type'),
  scope: text('scope'),
  id_token: text('id_token'),
  session_state: text('session_state'),
});

export const sessions = pgTable('sessions', {
  id: uuid('id').defaultRandom().primaryKey(),
  sessionToken: text('sessionToken').notNull().unique(),
  userId: uuid('userId').notNull().references(() => users.id, { onDelete: 'cascade' }),
  expires: timestamp('expires', { mode: 'date' }).notNull(),
});

export const verificationTokens = pgTable('verification_tokens', {
  identifier: text('identifier').notNull(),
  token: text('token').notNull().unique(),
  expires: timestamp('expires', { mode: 'date' }).notNull(),
});

// Main buyers table
export const buyers = pgTable('buyers', {
  id: uuid('id').defaultRandom().primaryKey(),
  fullName: varchar('fullName', { length: 80 }).notNull(),
  email: text('email'),
  phone: varchar('phone', { length: 15 }).notNull(),
  city: text('city').notNull(), // Chandigarh|Mohali|Zirakpur|Panchkula|Other
  propertyType: text('propertyType').notNull(), // Apartment|Villa|Plot|Office|Retail
  bhk: text('bhk'), // 1|2|3|4|Studio (optional for non-residential)
  purpose: text('purpose').notNull(), // Buy|Rent
  budgetMin: integer('budgetMin'),
  budgetMax: integer('budgetMax'),
  timeline: text('timeline').notNull(), // 0-3m|3-6m|>6m|Exploring
  source: text('source').notNull(), // Website|Referral|Walk-in|Call|Other
  status: text('status').notNull().default('New'), // New|Qualified|Contacted|Visited|Negotiation|Converted|Dropped
  notes: text('notes'),
  tags: json('tags').$type<string[]>().default([]),
  ownerId: uuid('ownerId').notNull().references(() => users.id, { onDelete: 'cascade' }),
  createdAt: timestamp('createdAt', { mode: 'date' }).notNull().defaultNow(),
  updatedAt: timestamp('updatedAt', { mode: 'date' }).notNull().defaultNow(),
});

// Buyer history for tracking changes
export const buyerHistory = pgTable('buyer_history', {
  id: uuid('id').defaultRandom().primaryKey(),
  buyerId: uuid('buyerId').notNull().references(() => buyers.id, { onDelete: 'cascade' }),
  changedBy: uuid('changedBy').notNull().references(() => users.id),
  changedAt: timestamp('changedAt', { mode: 'date' }).notNull().defaultNow(),
  diff: json('diff').$type<Record<string, { old: any; new: any }>>().notNull(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  buyers: many(buyers),
  buyerHistories: many(buyerHistory),
}));

export const buyersRelations = relations(buyers, ({ one, many }) => ({
  owner: one(users, {
    fields: [buyers.ownerId],
    references: [users.id],
  }),
  history: many(buyerHistory),
}));

export const buyerHistoryRelations = relations(buyerHistory, ({ one }) => ({
  buyer: one(buyers, {
    fields: [buyerHistory.buyerId],
    references: [buyers.id],
  }),
  changedByUser: one(users, {
    fields: [buyerHistory.changedBy],
    references: [users.id],
  }),
}));

// Types
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Buyer = typeof buyers.$inferSelect;
export type NewBuyer = typeof buyers.$inferInsert;
export type BuyerHistory = typeof buyerHistory.$inferSelect;
export type NewBuyerHistory = typeof buyerHistory.$inferInsert;