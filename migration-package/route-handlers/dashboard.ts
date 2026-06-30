import { Router } from "express";
import { db } from "@workspace/db";
import {
  projectsTable, tasksTable, risksTable, chatEntriesTable,
  transferBlocksTable, subAdminsTable, modulesTable, automationLogsTable,
} from "@workspace/db";
import { eq, and, count, sql } from "drizzle-orm";

const router = Router();

const BUCKETS = [
  "SHADOW_ADMIN_CORE", "FILE_MANAGER_CHAT_VAULT", "DCORE_CONSTRUCTION",
  "ESTIMATOR_QUOTES_PDF", "WEBSITE_SEO_MARKETING", "TRADING_FINANCE",
  "ECOMMERCE_PRODUCT_SYSTEMS", "FISHING_APP", "PERSONAL_ADMIN_BUSINESS", "DUPERELE",
];

router.get("/dashboard/summary", async (req, res) => {
  const [totalProjects] = await db.select({ count: count() }).from(projectsTable);
  const [activeProjects] = await db.select({ count: count() }).from(projectsTable).where(eq(projectsTable.status, "active"));
  const [totalTasks] = await db.select({ count: count() }).from(tasksTable);
  const [openTasks] = await db.select({ count: count() }).from(tasksTable).where(sql`${tasksTable.status} IN ('todo','in_progress','blocked')`);
  const [openRisks] = await db.select({ count: count() }).from(risksTable).where(and(eq(risksTable.type, "risk"), eq(risksTable.status, "open")));
  const [openConflicts] = await db.select({ count: count() }).from(risksTable).where(and(eq(risksTable.type, "conflict"), eq(risksTable.status, "open")));
  const [missingInfo] = await db.select({ count: count() }).from(risksTable).where(and(eq(risksTable.type, "missing"), eq(risksTable.status, "open")));
  const [chatEntries] = await db.select({ count: count() }).from(chatEntriesTable);
  const [transferBlocks] = await db.select({ count: count() }).from(transferBlocksTable);
  const [totalSubAdmins] = await db.select({ count: count() }).from(subAdminsTable);
  const [totalModules] = await db.select({ count: count() }).from(modulesTable);

  const lastLog = await db.select().from(automationLogsTable).orderBy(sql`${automationLogsTable.timestamp} DESC`).limit(1);
  const errorLogs = await db.select({ count: count() }).from(automationLogsTable)
    .where(and(eq(automationLogsTable.status, "error"), sql`${automationLogsTable.timestamp} > NOW() - INTERVAL '1 hour'`));

  const automationHealth = errorLogs[0].count > 3 ? "degraded" : "healthy";

  res.json({
    totalProjects: totalProjects.count,
    activeProjects: activeProjects.count,
    totalTasks: totalTasks.count,
    openTasks: openTasks.count,
    openRisks: openRisks.count,
    openConflicts: openConflicts.count,
    missingInfo: missingInfo.count,
    automationHealth,
    lastAutoRun: lastLog[0]?.timestamp?.toISOString() ?? new Date().toISOString(),
    totalSubAdmins: totalSubAdmins.count,
    totalModules: totalModules.count,
    chatEntriesCount: chatEntries.count,
    transferBlocksCount: transferBlocks.count,
  });
});

router.get("/dashboard/automation-status", async (req, res) => {
  const engines = [
    { name: "AUTO_SORT_ENGINE", status: "running", lastRun: new Date(Date.now() - 300000).toISOString(), nextRun: new Date(Date.now() + 300000).toISOString(), executionsToday: 48, description: "Auto-classifies and sorts incoming chat data into D-Core buckets" },
    { name: "AUTO_CLASSIFY", status: "running", lastRun: new Date(Date.now() - 120000).toISOString(), nextRun: new Date(Date.now() + 180000).toISOString(), executionsToday: 124, description: "Classifies new entries, assigns bucket, scores reliability/completeness" },
    { name: "RISK_DETECTOR", status: "running", lastRun: new Date(Date.now() - 600000).toISOString(), nextRun: new Date(Date.now() + 600000).toISOString(), executionsToday: 12, description: "Scans projects and tasks for risks, conflicts, missing information" },
    { name: "TRANSFER_BLOCK_GENERATOR", status: "idle", lastRun: new Date(Date.now() - 3600000).toISOString(), nextRun: new Date(Date.now() + 7200000).toISOString(), executionsToday: 3, description: "Auto-generates DCORE_CHAT_TRANSFER_BLOCK control index entries" },
    { name: "NEXT_ACTION_ENGINE", status: "running", lastRun: new Date(Date.now() - 60000).toISOString(), nextRun: new Date(Date.now() + 120000).toISOString(), executionsToday: 87, description: "Generates prioritized next actions from project state and blockers" },
    { name: "MASTER_INDEX_SYNC", status: "running", lastRun: new Date(Date.now() - 900000).toISOString(), nextRun: new Date(Date.now() + 900000).toISOString(), executionsToday: 6, description: "Keeps the master index up to date with all entity changes" },
  ];
  res.json({ engines });
});

router.get("/dashboard/next-actions", async (req, res) => {
  const criticalRisks = await db.select().from(risksTable)
    .where(and(eq(risksTable.severity, "critical"), eq(risksTable.status, "open")))
    .limit(3);
  const blockedTasks = await db.select().from(tasksTable)
    .where(eq(tasksTable.status, "blocked"))
    .limit(3);
  const criticalTasks = await db.select().from(tasksTable)
    .where(and(eq(tasksTable.priority, "critical"), eq(tasksTable.status, "todo")))
    .limit(2);

  const actions: any[] = [];
  let idCounter = 1;

  for (const r of criticalRisks) {
    actions.push({
      id: idCounter++, title: `RESOLVE CRITICAL: ${r.title}`, priority: "critical",
      source: "RISK_DETECTOR", bucket: r.bucket ?? "SHADOW_ADMIN_CORE",
      linkedEntityType: "risk", linkedEntityId: r.id, autoGenerated: true,
    });
  }
  for (const t of blockedTasks) {
    actions.push({
      id: idCounter++, title: `UNBLOCK: ${t.title}`, priority: "high",
      source: "NEXT_ACTION_ENGINE", bucket: t.bucket ?? "SHADOW_ADMIN_CORE",
      linkedEntityType: "task", linkedEntityId: t.id, autoGenerated: true,
    });
  }
  for (const t of criticalTasks) {
    actions.push({
      id: idCounter++, title: `EXECUTE: ${t.title}`, priority: "high",
      source: "NEXT_ACTION_ENGINE", bucket: t.bucket ?? "SHADOW_ADMIN_CORE",
      linkedEntityType: "task", linkedEntityId: t.id, autoGenerated: true,
    });
  }
  actions.push({
    id: idCounter++, title: "SYNC: Run full master index rebuild", priority: "medium",
    source: "MASTER_INDEX_SYNC", bucket: "SHADOW_ADMIN_CORE",
    linkedEntityType: null, linkedEntityId: null, autoGenerated: true,
  });
  actions.push({
    id: idCounter++, title: "LOAD: Import new ChatGPT chat HTML files to Chat Vault", priority: "medium",
    source: "AUTO_SORT_ENGINE", bucket: "FILE_MANAGER_CHAT_VAULT",
    linkedEntityType: null, linkedEntityId: null, autoGenerated: true,
  });

  res.json(actions);
});

router.get("/dashboard/project-health", async (req, res) => {
  const projects = await db.select().from(projectsTable).orderBy(sql`${projectsTable.health} DESC`).limit(20);
  const subAdmins = await db.select().from(subAdminsTable);
  const saMap = Object.fromEntries(subAdmins.map((s) => [s.id, s.name]));

  const results = await Promise.all(projects.map(async (p) => {
    const [blockers] = await db.select({ count: count() }).from(tasksTable)
      .where(and(eq(tasksTable.projectId, p.id), eq(tasksTable.status, "blocked")));
    return {
      projectId: p.id, name: p.name, health: p.health, bucket: p.bucket,
      completionPct: p.completionPct, blockers: blockers.count,
      subAdminName: p.subAdminId ? (saMap[p.subAdminId] ?? null) : null,
    };
  }));

  res.json(results);
});

export default router;
