import { useGetDashboardSummary, useGetAutomationStatus, useGetNextActions, useGetProjectHealth, useListBuckets, useListAutomationLogs } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Activity, AlertTriangle, AlertCircle, CheckCircle2, Clock, Terminal, ActivitySquare } from "lucide-react";
import { cn } from "@/lib/utils";

export default function CommandCenter() {
  const { data: summary, isLoading: loadingSummary } = useGetDashboardSummary();
  const { data: autoStatus, isLoading: loadingStatus } = useGetAutomationStatus();
  const { data: nextActions, isLoading: loadingActions } = useGetNextActions();
  const { data: projectHealth, isLoading: loadingHealth } = useGetProjectHealth();
  const { data: buckets, isLoading: loadingBuckets } = useListBuckets();
  const { data: logs, isLoading: loadingLogs } = useListAutomationLogs({ limit: 10 });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-display font-bold text-primary tracking-wider">COMMAND CENTER</h1>
        
        <div className="flex gap-4">
          <Card className="bg-card/50 border-primary/20 flex flex-row items-center p-3 gap-4">
            <div className="flex flex-col">
              <span className="text-xs text-muted-foreground font-mono">SYS HEALTH</span>
              <div className="flex items-center gap-2">
                <ActivitySquare className={cn("w-4 h-4", summary?.automationHealth === 'healthy' ? "text-primary" : "text-destructive")} />
                <span className="font-bold font-mono tracking-wider">{summary?.automationHealth?.toUpperCase() || 'UNKNOWN'}</span>
              </div>
            </div>
            <div className="w-px h-8 bg-border" />
            <div className="flex flex-col">
              <span className="text-xs text-muted-foreground font-mono">LAST AUTO-RUN</span>
              <span className="font-bold font-mono text-primary">{summary?.lastAutoRun ? new Date(summary.lastAutoRun).toLocaleTimeString() : '--:--:--'}</span>
            </div>
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-4">
        <StatsCard title="ACTIVE PROJECTS" value={summary?.activeProjects} total={summary?.totalProjects} />
        <StatsCard title="OPEN TASKS" value={summary?.openTasks} total={summary?.totalTasks} />
        <StatsCard title="RISKS/CONFLICTS" value={(summary?.openRisks || 0) + (summary?.openConflicts || 0)} className="text-warning" />
        <StatsCard title="CHAT ENTRIES" value={summary?.chatEntriesCount} />
        <StatsCard title="TRANSFER BLOCKS" value={summary?.transferBlocksCount} className="text-primary" />
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-mono text-sm tracking-widest text-muted-foreground flex items-center gap-2">
                <Activity className="w-4 h-4 text-primary" />
                PROJECT HEALTH
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loadingHealth ? <div className="animate-pulse h-32 bg-muted/20 rounded" /> : (
                <div className="space-y-2">
                  {projectHealth?.slice(0, 5).map(p => (
                    <div key={p.projectId} className="flex items-center justify-between p-3 border border-border bg-background/50 rounded flex-wrap gap-2">
                      <div className="flex items-center gap-3">
                        <HealthIndicator health={p.health} />
                        <span className="font-mono text-sm font-bold">{p.name}</span>
                      </div>
                      <div className="flex gap-4 items-center">
                        <span className="text-xs font-mono px-2 py-1 bg-accent text-accent-foreground rounded">{p.bucket}</span>
                        <div className="w-24 h-2 bg-muted rounded overflow-hidden">
                          <div className="h-full bg-primary" style={{ width: `${p.completionPct}%` }} />
                        </div>
                        <span className="text-xs font-mono text-muted-foreground">{p.completionPct}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="font-mono text-sm tracking-widest text-muted-foreground flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-warning" />
                NEXT ACTIONS / BLOCKERS
              </CardTitle>
            </CardHeader>
            <CardContent>
               {loadingActions ? <div className="animate-pulse h-32 bg-muted/20 rounded" /> : (
                <div className="space-y-2">
                  {nextActions?.slice(0, 5).map(a => (
                    <div key={a.id} className="flex items-center gap-3 p-2 border-l-2 border-primary bg-background/30">
                      <span className={cn(
                        "text-xs font-mono px-1",
                        a.priority === 'critical' ? "bg-destructive/20 text-destructive" : 
                        a.priority === 'high' ? "bg-warning/20 text-warning" : "text-muted-foreground"
                      )}>{a.priority.toUpperCase()}</span>
                      <span className="text-sm">{a.title}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="h-full bg-black border-border">
            <CardHeader className="border-b border-border/50 pb-4">
              <CardTitle className="font-mono text-sm tracking-widest text-primary flex items-center gap-2">
                <Terminal className="w-4 h-4" />
                AUTO_LOG_TAIL
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 font-mono text-xs">
              {loadingLogs ? <div className="animate-pulse h-full bg-muted/10" /> : (
                <div className="flex flex-col h-[400px] overflow-hidden">
                  {logs?.map((l, i) => (
                    <div key={i} className="p-2 border-b border-border/50 flex gap-3 hover:bg-white/5">
                      <span className="text-muted-foreground shrink-0">{new Date(l.timestamp).toLocaleTimeString()}</span>
                      <span className={cn("shrink-0", 
                        l.status === 'success' ? "text-success" : 
                        l.status === 'error' ? "text-destructive" : "text-warning"
                      )}>[{l.status.toUpperCase()}]</span>
                      <span className="text-primary/80 shrink-0">{l.engine}</span>
                      <span className="truncate">{l.action} {l.message}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function StatsCard({ title, value, total, className }: { title: string; value?: number; total?: number; className?: string }) {
  return (
    <Card>
      <CardContent className="p-4 flex flex-col justify-center h-full">
        <span className="text-xs font-mono text-muted-foreground mb-2">{title}</span>
        <div className="flex items-baseline gap-2">
          <span className={cn("text-3xl font-display font-bold", className || "text-foreground")}>{value !== undefined ? value : '-'}</span>
          {total !== undefined && <span className="text-sm text-muted-foreground font-mono">/ {total}</span>}
        </div>
      </CardContent>
    </Card>
  );
}

function HealthIndicator({ health }: { health: string }) {
  if (health === 'green') return <CheckCircle2 className="w-4 h-4 text-success" />;
  if (health === 'red') return <AlertTriangle className="w-4 h-4 text-destructive" />;
  return <AlertCircle className="w-4 h-4 text-warning" />;
}
