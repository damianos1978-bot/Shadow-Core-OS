import { Router } from "express";
import { db, projectsTable, subAdminsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

router.get("/projects", async (req, res) => {
  const { bucket, status } = req.query as { bucket?: string; status?: string };
  let query = db.select().from(projectsTable);
  const conditions: any[] = [];
  if (bucket) conditions.push(eq(projectsTable.bucket, bucket));
  if (status) conditions.push(eq(projectsTable.status, status));
  const projects = conditions.length
    ? await db.select().from(projectsTable).where(sql`${conditions.map((c) => c).join(" AND ")}`)
    : await db.select().from(projectsTable);

  const subAdmins = await db.select().from(subAdminsTable);
  const saMap = Object.fromEntries(subAdmins.map((s) => [s.id, s.name]));

  const result = projects
    .filter((p) => (!bucket || p.bucket === bucket) && (!status || p.status === status))
    .map((p) => ({
      ...p,
      tags: (p.tags as string[]) ?? [],
      subAdminName: p.subAdminId ? (saMap[p.subAdminId] ?? null) : null,
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt?.toISOString() ?? null,
    }));

  res.json(result);
});

router.post("/projects", async (req, res) => {
  const { name, description, bucket, status, health, subAdminId, priority, tags, completionPct } = req.body;
  const [project] = await db.insert(projectsTable).values({
    name, description, bucket, status: status ?? "planning",
    health: health ?? "green", subAdminId, priority: priority ?? "medium",
    tags: tags ?? [], completionPct: completionPct ?? 0,
  }).returning();
  const subAdmins = await db.select().from(subAdminsTable);
  const saMap = Object.fromEntries(subAdmins.map((s) => [s.id, s.name]));
  res.status(201).json({ ...project, tags: project.tags ?? [], subAdminName: project.subAdminId ? (saMap[project.subAdminId] ?? null) : null, createdAt: project.createdAt.toISOString(), updatedAt: project.updatedAt?.toISOString() ?? null });
});

router.get("/projects/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [project] = await db.select().from(projectsTable).where(eq(projectsTable.id, id));
  if (!project) return res.status(404).json({ error: "Not found" });
  const subAdmins = await db.select().from(subAdminsTable);
  const saMap = Object.fromEntries(subAdmins.map((s) => [s.id, s.name]));
  return res.json({ ...project, tags: project.tags ?? [], subAdminName: project.subAdminId ? (saMap[project.subAdminId] ?? null) : null, createdAt: project.createdAt.toISOString(), updatedAt: project.updatedAt?.toISOString() ?? null });
});

router.patch("/projects/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const { name, description, bucket, status, health, subAdminId, completionPct, priority, tags } = req.body;
  const updates: any = {};
  if (name !== undefined) updates.name = name;
  if (description !== undefined) updates.description = description;
  if (bucket !== undefined) updates.bucket = bucket;
  if (status !== undefined) updates.status = status;
  if (health !== undefined) updates.health = health;
  if (subAdminId !== undefined) updates.subAdminId = subAdminId;
  if (completionPct !== undefined) updates.completionPct = completionPct;
  if (priority !== undefined) updates.priority = priority;
  if (tags !== undefined) updates.tags = tags;
  const [project] = await db.update(projectsTable).set(updates).where(eq(projectsTable.id, id)).returning();
  if (!project) return res.status(404).json({ error: "Not found" });
  const subAdmins = await db.select().from(subAdminsTable);
  const saMap = Object.fromEntries(subAdmins.map((s) => [s.id, s.name]));
  return res.json({ ...project, tags: project.tags ?? [], subAdminName: project.subAdminId ? (saMap[project.subAdminId] ?? null) : null, createdAt: project.createdAt.toISOString(), updatedAt: project.updatedAt?.toISOString() ?? null });
});

router.delete("/projects/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(projectsTable).where(eq(projectsTable.id, id));
  res.status(204).send();
});

export default router;
