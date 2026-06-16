import { Router } from "express";
import { db, chatEntriesTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

const serialize = (e: any) => ({
  ...e,
  tags: (e.tags as string[]) ?? [],
  linkedProjectIds: (e.linkedProjectIds as number[]) ?? [],
  createdAt: e.createdAt.toISOString(),
});

router.get("/chat-vault", async (req, res) => {
  const { bucket, search } = req.query as { bucket?: string; search?: string };
  let items = await db.select().from(chatEntriesTable);
  if (bucket) items = items.filter((e) => e.bucket === bucket);
  if (search) {
    const s = search.toLowerCase();
    items = items.filter((e) => e.title.toLowerCase().includes(s) || (e.content ?? "").toLowerCase().includes(s));
  }
  res.json(items.map(serialize));
});

router.post("/chat-vault", async (req, res) => {
  const { title, content, bucket, sourceType, sourceTrace, reliabilityScore, completenessScore, tags, linkedProjectIds, autoClassified } = req.body;
  const [item] = await db.insert(chatEntriesTable).values({
    title, content, bucket, sourceType: sourceType ?? "chatgpt",
    sourceTrace, reliabilityScore: reliabilityScore ?? 75,
    completenessScore: completenessScore ?? 60,
    tags: tags ?? [], linkedProjectIds: linkedProjectIds ?? [],
    autoClassified: autoClassified ?? false,
  }).returning();
  res.status(201).json(serialize(item));
});

router.get("/chat-vault/:id", async (req, res) => {
  const [item] = await db.select().from(chatEntriesTable).where(eq(chatEntriesTable.id, parseInt(req.params.id)));
  if (!item) return res.status(404).json({ error: "Not found" });
  return res.json(serialize(item));
});

router.patch("/chat-vault/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const updates: any = {};
  for (const key of ["title", "content", "bucket", "reliabilityScore", "completenessScore", "tags", "linkedProjectIds"]) {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  }
  const [item] = await db.update(chatEntriesTable).set(updates).where(eq(chatEntriesTable.id, id)).returning();
  if (!item) return res.status(404).json({ error: "Not found" });
  return res.json(serialize(item));
});

export default router;
