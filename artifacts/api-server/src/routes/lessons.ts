import { Router } from "express";
import { db, lessonsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

const serialize = (l: any) => ({ ...l, createdAt: l.createdAt.toISOString() });

router.get("/lessons", async (_req, res) => {
  const items = await db.select().from(lessonsTable);
  res.json(items.map(serialize));
});

router.post("/lessons", async (req, res) => {
  const { title, content, category, impact, linkedProjectId, autoExtracted } = req.body;
  const [item] = await db.insert(lessonsTable).values({
    title, content, category: category ?? "process", impact: impact ?? "medium",
    linkedProjectId: linkedProjectId ?? null, autoExtracted: autoExtracted ?? false,
  }).returning();
  res.status(201).json(serialize(item));
});

router.patch("/lessons/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const updates: any = {};
  for (const key of ["title", "content", "category", "impact", "appliedAt", "linkedProjectId"]) {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  }
  const [item] = await db.update(lessonsTable).set(updates).where(eq(lessonsTable.id, id)).returning();
  if (!item) return res.status(404).json({ error: "Not found" });
  return res.json(serialize(item));
});

export default router;
