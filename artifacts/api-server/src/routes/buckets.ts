import { Router } from "express";
import { db, projectsTable, tasksTable, risksTable, subAdminsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router = Router();

const BUCKETS = [
  { slug: "SHADOW_ADMIN_CORE", name: "Shadow Admin Core", description: "Central OS management, sub-admin coordination, system configuration" },
  { slug: "FILE_MANAGER_CHAT_VAULT", name: "File Manager & Chat Vault", description: "ChatGPT chat storage, transfer blocks, knowledge extraction" },
  { slug: "DCORE_CONSTRUCTION", name: "D-Core Construction", description: "Construction projects, estimating, site management" },
  { slug: "ESTIMATOR_QUOTES_PDF", name: "Estimator & Quotes PDF", description: "Quote generation, PDF exports, client proposals" },
  { slug: "WEBSITE_SEO_MARKETING", name: "Website, SEO & Marketing", description: "Website development, SEO campaigns, marketing automation" },
  { slug: "TRADING_FINANCE", name: "Trading & Finance", description: "Trading systems, financial tracking, investment management" },
  { slug: "ECOMMERCE_PRODUCT_SYSTEMS", name: "Ecommerce & Product Systems", description: "Online store management, product catalog, order processing" },
  { slug: "FISHING_APP", name: "Fishing App", description: "Fishing app development, features, user management" },
  { slug: "PERSONAL_ADMIN_BUSINESS", name: "Personal Admin & Business", description: "Personal tasks, business admin, legal, accounting" },
  { slug: "DUPERELE", name: "Duperele", description: "Duperele project development and operations" },
];

router.get("/buckets", async (_req, res) => {
  const projects = await db.select().from(projectsTable);
  const tasks = await db.select().from(tasksTable);
  const risks = await db.select().from(risksTable).where(eq(risksTable.status, "open"));
  const subAdmins = await db.select().from(subAdminsTable);

  const result = BUCKETS.map((b, i) => {
    const bProjects = projects.filter((p) => p.bucket === b.slug);
    const bTasks = tasks.filter((t) => t.bucket === b.slug);
    const bRisks = risks.filter((r) => r.bucket === b.slug);

    const projectHealthValues = bProjects.map((p) => p.health);
    let health: "green" | "yellow" | "red" | "inactive" = "inactive";
    if (bProjects.length === 0) health = "inactive";
    else if (projectHealthValues.includes("red")) health = "red";
    else if (projectHealthValues.includes("yellow")) health = "yellow";
    else health = "green";

    const subAdmin = subAdmins.find((s) => (s.assignedBuckets as string[]).includes(b.slug));

    const lastProject = bProjects.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())[0];

    return {
      id: i + 1,
      name: b.name,
      slug: b.slug,
      description: b.description,
      health,
      projectCount: bProjects.length,
      taskCount: bTasks.length,
      riskCount: bRisks.length,
      subAdminName: subAdmin?.name ?? null,
      lastActivity: lastProject?.updatedAt?.toISOString() ?? null,
    };
  });

  res.json(result);
});

export default router;
