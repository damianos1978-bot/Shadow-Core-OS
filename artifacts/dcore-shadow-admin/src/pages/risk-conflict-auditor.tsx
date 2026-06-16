import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const SEV_COLOR: Record<string, string> = {
  critical: "destructive",
  high: "destructive",
  medium: "default",
  low: "secondary",
};

const TYPE_LABEL: Record<string, string> = {
  risk: "RISK",
  conflict: "CONFLICT",
  missing: "MISSING INFO",
};

export default function RiskConflictAuditor() {
  const { data: items = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/risks"],
    queryFn: () => fetch("/api/risks").then((r) => r.json()),
  });
  const { data: summary } = useQuery<any>({
    queryKey: ["/api/risks/audit-summary"],
    queryFn: () => fetch("/api/risks/audit-summary").then((r) => r.json()),
  });

  if (isLoading) return <div className="p-6 text-muted-foreground font-mono">SCANNING FOR RISKS...</div>;

  const open = items.filter((r: any) => r.status === "open");
  const resolved = items.filter((r: any) => r.status === "resolved");

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-mono tracking-tight">RISK / CONFLICT AUDITOR</h1>
        <p className="text-sm text-muted-foreground font-mono">AUTO-DETECTED RISKS, CONFLICTS & MISSING INFO</p>
      </div>

      {summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "OPEN RISKS", value: summary.risks, color: "text-destructive" },
            { label: "CONFLICTS", value: summary.conflicts, color: "text-orange-500" },
            { label: "MISSING INFO", value: summary.missing, color: "text-yellow-500" },
            { label: "CRITICAL", value: summary.bySeverity?.critical ?? 0, color: "text-destructive" },
          ].map((s) => (
            <Card key={s.label}>
              <CardContent className="pt-4">
                <p className="text-xs font-mono text-muted-foreground">{s.label}</p>
                <p className={`text-3xl font-bold font-mono ${s.color}`}>{s.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <div className="space-y-3">
        <h2 className="text-sm font-mono font-bold text-muted-foreground">OPEN ITEMS ({open.length})</h2>
        {open.map((r: any) => (
          <Card key={r.id} className={`border-l-4 ${r.severity === "critical" || r.severity === "high" ? "border-l-destructive" : "border-l-yellow-500"}`}>
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between gap-2">
                <CardTitle className="text-sm font-mono">{r.title}</CardTitle>
                <div className="flex gap-2 flex-shrink-0">
                  <Badge variant="outline" className="font-mono text-xs">{TYPE_LABEL[r.type] ?? r.type}</Badge>
                  <Badge variant={SEV_COLOR[r.severity] as any ?? "default"} className="font-mono text-xs">{r.severity.toUpperCase()}</Badge>
                  {r.autoDetected && <Badge variant="secondary" className="font-mono text-xs">AUTO</Badge>}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{r.description}</p>
              {r.projectName && <p className="text-xs font-mono text-muted-foreground mt-2">PROJECT: {r.projectName}</p>}
              {r.bucket && <p className="text-xs font-mono text-muted-foreground">BUCKET: {r.bucket}</p>}
            </CardContent>
          </Card>
        ))}
      </div>

      {resolved.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-mono font-bold text-muted-foreground">RESOLVED ({resolved.length})</h2>
          {resolved.map((r: any) => (
            <Card key={r.id} className="border-l-4 border-l-green-500 opacity-60">
              <CardHeader className="pb-1">
                <CardTitle className="text-sm font-mono line-through">{r.title}</CardTitle>
              </CardHeader>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
