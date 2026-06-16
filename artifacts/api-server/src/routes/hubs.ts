import { Router } from "express";
import { db, hubsTable, subAdminsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

const enrich = async (h: any) => {
  let subAdminName: string | null = null;
  if (h.subAdminId) {
    const [s] = await db.select().from(subAdminsTable).where(eq(subAdminsTable.id, h.subAdminId));
    subAdminName = s?.name ?? null;
  }
  return { ...h, linkedProjectIds: (h.linkedProjectIds as number[]) ?? [], subAdminName, createdAt: h.createdAt.toISOString() };
};

router.get("/hubs", async (_req, res) => {
  const items = await db.select().from(hubsTable);
  res.json(await Promise.all(items.map(enrich)));
});

router.post("/hubs", async (req, res) => {
  const { name, bucket, description, status, subAdminId, linkedProjectIds } = req.body;
  const [item] = await db.insert(hubsTable).values({
    name, bucket, description, status: status ?? "active",
    subAdminId: subAdminId ?? null, linkedProjectIds: linkedProjectIds ?? [],
  }).returning();
  res.status(201).json(await enrich(item));
});

router.patch("/hubs/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const updates: any = {};
  for (const key of ["name", "bucket", "description", "status", "subAdminId", "linkedProjectIds"]) {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  }
  const [item] = await db.update(hubsTable).set(updates).where(eq(hubsTable.id, id)).returning();
  if (!item) return res.status(404).json({ error: "Not found" });
  return res.json(await enrich(item));
});

export default router;
