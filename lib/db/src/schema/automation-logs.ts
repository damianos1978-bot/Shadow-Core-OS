import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const automationLogsTable = pgTable("automation_logs", {
  id: serial("id").primaryKey(),
  engine: text("engine").notNull(),
  action: text("action").notNull(),
  status: text("status").notNull().default("info"),
  message: text("message"),
  entityType: text("entity_type"),
  entityId: integer("entity_id"),
  duration: integer("duration"),
  timestamp: timestamp("timestamp", { withTimezone: true }).notNull().defaultNow(),
});

export const insertAutomationLogSchema = createInsertSchema(automationLogsTable).omit({ id: true, timestamp: true });
export type InsertAutomationLog = z.infer<typeof insertAutomationLogSchema>;
export type AutomationLog = typeof automationLogsTable.$inferSelect;
