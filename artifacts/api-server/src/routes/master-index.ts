import { Router } from "express";
import { db, projectsTable, tasksTable, risksTable, chatEntriesTable, transferBlocksTable, modulesTable, backlogItemsTable } from "@workspace/db";

const router = Router();

const BUCKETS = [
  "SHADOW_ADMIN_CORE", "FILE_MANAGER_CHAT_VAULT", "DCORE_CONSTRUCTION",
  "ESTIMATOR_QUOTES_PDF", "WEBSITE_SEO_MARKETING", "TRADING_FINANCE",
  "ECOMMERCE_PRODUCT_SYSTEMS", "FISHING_APP", "PERSONAL_ADMIN_BUSINESS", "DUPERELE",
];

router.get("/master-index", async (req, res) => {
  const { bucket, entityType } = req.query as Record<string, string>;

  const entries: any[] = [];
  let id = 1;

  if (!entityType || entityType === "project") {
    const projects = await db.select().from(projectsTable);
    for (const p of projects) {
      if (!bucket || p.bucket === bucket) {
        entries.push({ id: id++, entityType: "project", entityId: p.id, title: p.name, bucket: p.bucket, tags: (p.tags as string[]) ?? [], status: p.status, createdAt: p.createdAt.toISOString() });
      }
    }
  }
  if (!entityType || entityType === "task") {
    const tasks = await db.select().from(tasksTable);
    for (const t of tasks) {
      if (!bucket || t.bucket === bucket) {
        entries.push({ id: id++, entityType: "task", entityId: t.id, title: t.title, bucket: t.bucket ?? "SHADOW_ADMIN_CORE", tags: [], status: t.status, createdAt: t.createdAt.toISOString() });
      }
    }
  }
  if (!entityType || entityType === "risk") {
    const risks = await db.select().from(risksTable);
    for (const r of risks) {
      if (!bucket || r.bucket === bucket) {
        entries.push({ id: id++, entityType: "risk", entityId: r.id, title: r.title, bucket: r.bucket ?? "SHADOW_ADMIN_CORE", tags: [], status: r.status, createdAt: r.createdAt.toISOString() });
      }
    }
  }
  if (!entityType || entityType === "chat_entry") {
    const chats = await db.select().from(chatEntriesTable);
    for (const c of chats) {
      if (!bucket || c.bucket === bucket) {
        entries.push({ id: id++, entityType: "chat_entry", entityId: c.id, title: c.title, bucket: c.bucket, tags: (c.tags as string[]) ?? [], status: c.sourceType, createdAt: c.createdAt.toISOString() });
      }
    }
  }
  if (!entityType || entityType === "transfer_block") {
    const tbs = await db.select().from(transferBlocksTable);
    for (const tb of tbs) {
      if (!bucket || tb.bucket === bucket) {
        entries.push({ id: id++, entityType: "transfer_block", entityId: tb.id, title: tb.title, bucket: tb.bucket, tags: [], status: tb.status, createdAt: tb.createdAt.toISOString() });
      }
    }
  }

  res.json(entries);
});

router.get("/master-index/stats", async (_req, res) => {
  const projects = await db.select().from(projectsTable);
  const tasks = await db.select().from(tasksTable);
  const risks = await db.select().from(risksTable);
  const chats = await db.select().from(chatEntriesTable);

  const stats = BUCKETS.map((bucket) => ({
    bucket,
    projects: projects.filter((p) => p.bucket === bucket).length,
    tasks: tasks.filter((t) => t.bucket === bucket).length,
    risks: risks.filter((r) => r.bucket === bucket).length,
    chatEntries: chats.filter((c) => c.bucket === bucket).length,
    totalEntries: projects.filter((p) => p.bucket === bucket).length +
      tasks.filter((t) => t.bucket === bucket).length +
      risks.filter((r) => r.bucket === bucket).length +
      chats.filter((c) => c.bucket === bucket).length,
  }));

  res.json(stats);
});

export default router;
