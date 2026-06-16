import { Router, type IRouter } from "express";
import healthRouter from "./health";
import dashboardRouter from "./dashboard";
import projectsRouter from "./projects";
import subAdminsRouter from "./sub-admins";
import modulesRouter from "./modules";
import hubsRouter from "./hubs";
import tasksRouter from "./tasks";
import chatVaultRouter from "./chat-vault";
import transferBlocksRouter from "./transfer-blocks";
import risksRouter from "./risks";
import backlogRouter from "./backlog";
import lessonsRouter from "./lessons";
import integrationsRouter from "./integrations";
import automationLogsRouter from "./automation-logs";
import masterIndexRouter from "./master-index";
import bucketsRouter from "./buckets";

const router: IRouter = Router();

router.use(healthRouter);
router.use(dashboardRouter);
router.use(projectsRouter);
router.use(subAdminsRouter);
router.use(modulesRouter);
router.use(hubsRouter);
router.use(tasksRouter);
router.use(chatVaultRouter);
router.use(transferBlocksRouter);
router.use(risksRouter);
router.use(backlogRouter);
router.use(lessonsRouter);
router.use(integrationsRouter);
router.use(automationLogsRouter);
router.use(masterIndexRouter);
router.use(bucketsRouter);

export default router;
