import { Router } from "express";
import { db, automationLogsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

const serialize = (l: any) => ({ ...l, timestamp: l.timestamp.toISOString() });

router.get("/automation-logs", async (req, res) => {
  const { engine, status, limit } = req.query as Record<string, string>;
  let items = await db.select().from(automationLogsTable)
    .orderBy(sql`${automationLogsTable.timestamp} DESC`)
    .limit(limit ? parseInt(limit) : 100);
  if (engine) items = items.filter((l) => l.engine === engine);
  if (status) items = items.filter((l) => l.status === status);
  res.json(items.map(serialize));
});

router.post("/automation-logs", async (req, res) => {
  const { engine, action, status, message, entityType, entityId, duration } = req.body;
  const [item] = await db.insert(automationLogsTable).values({
    engine, action, status: status ?? "info", message,
    entityType, entityId, duration,
  }).returning();
  res.status(201).json(serialize(item));
});

export default router;
