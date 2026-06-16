import { pgTable, text, serial, timestamp, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const chatEntriesTable = pgTable("chat_entries", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  content: text("content"),
  bucket: text("bucket").notNull(),
  sourceType: text("source_type").notNull().default("chatgpt"),
  sourceTrace: text("source_trace"),
  reliabilityScore: integer("reliability_score").notNull().default(75),
  completenessScore: integer("completeness_score").notNull().default(60),
  tags: jsonb("tags").$type<string[]>().notNull().default([]),
  linkedProjectIds: jsonb("linked_project_ids").$type<number[]>().notNull().default([]),
  autoClassified: boolean("auto_classified").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertChatEntrySchema = createInsertSchema(chatEntriesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertChatEntry = z.infer<typeof insertChatEntrySchema>;
export type ChatEntry = typeof chatEntriesTable.$inferSelect;
