import { Router } from "express";
import { db, integrationsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

const serialize = (i: any) => ({ ...i, createdAt: i.createdAt.toISOString() });

router.get("/integrations", async (_req, res) => {
  const items = await db.select().from(integrationsTable);
  res.json(items.map(serialize));
});

router.post("/integrations", async (req, res) => {
  const { name, service, status, description, autoEnabled } = req.body;
  const [item] = await db.insert(integrationsTable).values({
    name, service, status: status ?? "placeholder",
    description, autoEnabled: autoEnabled ?? false,
  }).returning();
  res.status(201).json(serialize(item));
});

router.patch("/integrations/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const updates: any = {};
  for (const key of ["name", "service", "status", "description", "autoEnabled", "lastSyncAt"]) {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  }
  const [item] = await db.update(integrationsTable).set(updates).where(eq(integrationsTable.id, id)).returning();
  if (!item) return res.status(404).json({ error: "Not found" });
  return res.json(serialize(item));
});

export default router;
