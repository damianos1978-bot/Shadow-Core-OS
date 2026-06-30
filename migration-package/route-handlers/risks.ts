import { Router } from "express";
import { db, risksTable, projectsTable } from "@workspace/db";
import { eq, and, count } from "drizzle-orm";

const router = Router();

const enrich = async (r: any) => {
  let projectName: string | null = null;
  if (r.projectId) {
    const [p] = await db.select().from(projectsTable).where(eq(projectsTable.id, r.projectId));
    projectName = p?.name ?? null;
  }
  return { ...r, projectName, createdAt: r.createdAt.toISOString() };
};

router.get("/risks", async (req, res) => {
  const { type, severity, projectId } = req.query as Record<string, string>;
  let items = await db.select().from(risksTable);
  if (type) items = items.filter((r) => r.type === type);
  if (severity) items = items.filter((r) => r.severity === severity);
  if (projectId) items = items.filter((r) => r.projectId === parseInt(projectId));
  res.json(await Promise.all(items.map(enrich)));
});

router.post("/risks", async (req, res) => {
  const { title, description, type, severity, status, projectId, bucket, autoDetected, resolution } = req.body;
  const [item] = await db.insert(risksTable).values({
    title, description, type: type ?? "risk", severity: severity ?? "medium",
    status: status ?? "open", projectId: projectId ?? null,
    bucket: bucket ?? null, autoDetected: autoDetected ?? false,
    resolution: resolution ?? null,
  }).returning();
  res.status(201).json(await enrich(item));
});

router.patch("/risks/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const updates: any = {};
  for (const key of ["title", "description", "severity", "status", "resolution"]) {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  }
  const [item] = await db.update(risksTable).set(updates).where(eq(risksTable.id, id)).returning();
  if (!item) return res.status(404).json({ error: "Not found" });
  return res.json(await enrich(item));
});

router.get("/risks/audit-summary", async (_req, res) => {
  const openRisks = await db.select().from(risksTable).where(eq(risksTable.status, "open"));
  const risks = openRisks.filter((r) => r.type === "risk").length;
  const conflicts = openRisks.filter((r) => r.type === "conflict").length;
  const missing = openRisks.filter((r) => r.type === "missing").length;
  const bySeverity = {
    critical: openRisks.filter((r) => r.severity === "critical").length,
    high: openRisks.filter((r) => r.severity === "high").length,
    medium: openRisks.filter((r) => r.severity === "medium").length,
    low: openRisks.filter((r) => r.severity === "low").length,
  };
  res.json({ totalOpen: openRisks.length, risks, conflicts, missing, bySeverity });
});

export default router;
