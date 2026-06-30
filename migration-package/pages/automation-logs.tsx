import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";

const STATUS_COLOR: Record<string, string> = {
  success: "default",
  warning: "secondary",
  error: "destructive",
  info: "outline",
};

const ENGINES = [
  "ALL", "AUTO_CLASSIFY", "AUTO_SORT_ENGINE", "RISK_DETECTOR",
  "TRANSFER_BLOCK_GENERATOR", "NEXT_ACTION_ENGINE", "MASTER_INDEX_SYNC",
];

export default function AutomationLogs() {
  const [selectedEngine, setSelectedEngine] = useState("ALL");

  const { data: logs = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/automation-logs", selectedEngine],
    queryFn: () => {
      const params = new URLSearchParams({ limit: "100" });
      if (selectedEngine !== "ALL") params.set("engine", selectedEngine);
      return fetch(`/api/automation-logs?${params}`).then((r) => r.json());
    },
  });

  const { data: statusData } = useQuery<any>({
    queryKey: ["/api/dashboard/automation-status"],
    queryFn: () => fetch("/api/dashboard/automation-status").then((r) => r.json()),
  });

  if (isLoading) return <div className="p-6 text-muted-foreground font-mono">LOADING AUTOMATION LOGS...</div>;

  const engines = statusData?.engines ?? [];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-mono tracking-tight">AUTOMATION LOGS</h1>
        <p className="text-sm text-muted-foreground font-mono">REAL-TIME ENGINE ACTIVITY & EXECUTION HISTORY</p>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {engines.slice(0, 6).map((eng: any) => (
          <Card key={eng.name} className={`border-l-4 ${eng.status === "running" ? "border-l-green-500" : "border-l-muted"}`}>
            <CardContent className="pt-3 pb-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-mono font-bold">{eng.name}</p>
                <Badge variant={eng.status === "running" ? "default" : "secondary"} className="font-mono text-xs">{eng.status.toUpperCase()}</Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-1 font-mono">TODAY: {eng.executionsToday} executions</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex gap-2 flex-wrap">
        {ENGINES.map((e) => (
          <button key={e} onClick={() => setSelectedEngine(e)}
            className={`text-xs font-mono px-2 py-1 rounded border transition-colors ${selectedEngine === e ? "bg-primary text-primary-foreground border-primary" : "bg-background border-border hover:border-primary"}`}>
            {e === "ALL" ? "ALL ENGINES" : e}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {logs.map((log: any) => (
          <div key={log.id} className="flex items-start gap-3 p-3 rounded border bg-card font-mono text-xs">
            <Badge variant={STATUS_COLOR[log.status] as any ?? "outline"} className="text-xs w-16 justify-center flex-shrink-0">{log.status.toUpperCase()}</Badge>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-primary">{log.engine}</span>
                <span className="text-muted-foreground">{log.action}</span>
              </div>
              <p className="text-muted-foreground mt-0.5 truncate">{log.message}</p>
            </div>
            <div className="text-right flex-shrink-0 text-muted-foreground space-y-0.5">
              <p>{new Date(log.timestamp).toLocaleTimeString()}</p>
              {log.duration && <p>{log.duration}ms</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
