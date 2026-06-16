import { Router } from "express";
import { db, modulesTable, projectsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

const enrich = async (m: any) => {
  let projectName: string | null = null;
  if (m.projectId) {
    const [p] = await db.select().from(projectsTable).where(eq(projectsTable.id, m.projectId));
    projectName = p?.name ?? null;
  }
  return { ...m, projectName, createdAt: m.createdAt.toISOString() };
};

router.get("/modules", async (req, res) => {
  const { projectId, status } = req.query as { projectId?: string; status?: string };
  let items = await db.select().from(modulesTable);
  if (projectId) items = items.filter((m) => m.projectId === parseInt(projectId));
  if (status) items = items.filter((m) => m.status === status);
  res.json(await Promise.all(items.map(enrich)));
});

router.post("/modules", async (req, res) => {
  const { name, type, description, status, projectId, version, autoEnabled } = req.body;
  const [item] = await db.insert(modulesTable).values({
    name, type, description, status: status ?? "concept",
    projectId: projectId ?? null, version: version ?? null,
    autoEnabled: autoEnabled ?? false,
  }).returning();
  res.status(201).json(await enrich(item));
});

router.get("/modules/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [item] = await db.select().from(modulesTable).where(eq(modulesTable.id, id));
  if (!item) return res.status(404).json({ error: "Not found" });
  return res.json(await enrich(item));
});

router.patch("/modules/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const updates: any = {};
  for (const key of ["name", "type", "description", "status", "projectId", "version", "autoEnabled"]) {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  }
  const [item] = await db.update(modulesTable).set(updates).where(eq(modulesTable.id, id)).returning();
  if (!item) return res.status(404).json({ error: "Not found" });
  return res.json(await enrich(item));
});

export default router;
