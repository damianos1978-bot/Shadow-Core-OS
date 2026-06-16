import { Router } from "express";
import { db, subAdminsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

const serialize = (s: any) => ({
  ...s,
  assignedBuckets: (s.assignedBuckets as string[]) ?? [],
  assignedProjectIds: (s.assignedProjectIds as number[]) ?? [],
  capabilities: (s.capabilities as string[]) ?? [],
  createdAt: s.createdAt.toISOString(),
});

router.get("/sub-admins", async (_req, res) => {
  const items = await db.select().from(subAdminsTable);
  res.json(items.map(serialize));
});

router.post("/sub-admins", async (req, res) => {
  const { name, role, status, assignedBuckets, capabilities } = req.body;
  const [item] = await db.insert(subAdminsTable).values({
    name, role, status: status ?? "active",
    assignedBuckets: assignedBuckets ?? [], assignedProjectIds: [],
    capabilities: capabilities ?? [],
  }).returning();
  res.status(201).json(serialize(item));
});

router.get("/sub-admins/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [item] = await db.select().from(subAdminsTable).where(eq(subAdminsTable.id, id));
  if (!item) return res.status(404).json({ error: "Not found" });
  return res.json(serialize(item));
});

router.patch("/sub-admins/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const updates: any = {};
  for (const key of ["name", "role", "status", "assignedBuckets", "capabilities", "performanceScore"]) {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  }
  const [item] = await db.update(subAdminsTable).set(updates).where(eq(subAdminsTable.id, id)).returning();
  if (!item) return res.status(404).json({ error: "Not found" });
  return res.json(serialize(item));
});

export default router;
