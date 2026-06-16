import { pgTable, text, serial, timestamp, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const subAdminsTable = pgTable("sub_admins", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  role: text("role").notNull(),
  status: text("status").notNull().default("active"),
  assignedBuckets: jsonb("assigned_buckets").$type<string[]>().notNull().default([]),
  assignedProjectIds: jsonb("assigned_project_ids").$type<number[]>().notNull().default([]),
  capabilities: jsonb("capabilities").$type<string[]>().notNull().default([]),
  performanceScore: integer("performance_score"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertSubAdminSchema = createInsertSchema(subAdminsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertSubAdmin = z.infer<typeof insertSubAdminSchema>;
export type SubAdmin = typeof subAdminsTable.$inferSelect;
