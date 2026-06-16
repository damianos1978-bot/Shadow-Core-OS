import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppLayout } from "@/components/layout/app-layout";
import NotFound from "@/pages/not-found";

import CommandCenter from "./pages/command-center";
import ProjectRegistry from "./pages/project-registry";
import SubAdminRegistry from "./pages/sub-admin-registry";
import ModuleFactory from "./pages/module-factory";
import ChatKnowledgeVault from "./pages/chat-knowledge-vault";
import TransferBlockIndex from "./pages/transfer-block-index";
import RiskConflictAuditor from "./pages/risk-conflict-auditor";
import DevelopmentBacklog from "./pages/development-backlog";
import HubManager from "./pages/hub-manager";
import LessonsLog from "./pages/lessons-log";
import IntegrationManager from "./pages/integration-manager";
import MasterIndex from "./pages/master-index";
import AutomationLogs from "./pages/automation-logs";

const queryClient = new QueryClient();

function Router() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={CommandCenter} />
        <Route path="/projects" component={ProjectRegistry} />
        <Route path="/sub-admins" component={SubAdminRegistry} />
        <Route path="/modules" component={ModuleFactory} />
        <Route path="/chat-vault" component={ChatKnowledgeVault} />
        <Route path="/transfer-blocks" component={TransferBlockIndex} />
        <Route path="/audit" component={RiskConflictAuditor} />
        <Route path="/backlog" component={DevelopmentBacklog} />
        <Route path="/hubs" component={HubManager} />
        <Route path="/lessons" component={LessonsLog} />
        <Route path="/integrations" component={IntegrationManager} />
        <Route path="/index" component={MasterIndex} />
        <Route path="/automation" component={AutomationLogs} />
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
