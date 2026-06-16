import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const STATUS_COLOR: Record<string, string> = {
  active: "default",
  pending: "secondary",
  placeholder: "outline",
  error: "destructive",
  disconnected: "destructive",
};

const SERVICE_ICON: Record<string, string> = {
  google_drive: "📁",
  openai: "🤖",
  notion: "📝",
  github: "💻",
  replit: "⚡",
  website: "🌐",
};

export default function IntegrationManager() {
  const { data: integrations = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/integrations"],
    queryFn: () => fetch("/api/integrations").then((r) => r.json()),
  });

  const active = integrations.filter((i: any) => i.status === "active");
  const pending = integrations.filter((i: any) => i.status === "pending");
  const placeholder = integrations.filter((i: any) => i.status === "placeholder");

  if (isLoading) return <div className="p-6 text-muted-foreground font-mono">LOADING INTEGRATIONS...</div>;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-mono tracking-tight">INTEGRATION MANAGER</h1>
        <p className="text-sm text-muted-foreground font-mono">EXTERNAL SERVICE CONNECTIONS</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "ACTIVE", count: active.length, color: "text-green-500" },
          { label: "PENDING", count: pending.length, color: "text-yellow-500" },
          { label: "PLACEHOLDER", count: placeholder.length, color: "text-muted-foreground" },
        ].map((s) => (
          <Card key={s.label}>
            <CardContent className="pt-4">
              <p className="text-xs font-mono text-muted-foreground">{s.label}</p>
              <p className={`text-3xl font-bold font-mono ${s.color}`}>{s.count}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {integrations.map((int: any) => (
          <Card key={int.id}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{SERVICE_ICON[int.service] ?? "🔌"}</span>
                  <CardTitle className="text-sm font-mono">{int.name}</CardTitle>
                </div>
                <div className="flex gap-2">
                  <Badge variant={STATUS_COLOR[int.status] as any ?? "outline"} className="font-mono text-xs">{int.status.toUpperCase()}</Badge>
                  {int.autoEnabled && <Badge variant="secondary" className="font-mono text-xs">AUTO</Badge>}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">{int.description}</p>
              {int.lastSyncAt && (
                <p className="text-xs font-mono text-muted-foreground mt-2">
                  LAST SYNC: {new Date(int.lastSyncAt).toLocaleString()}
                </p>
              )}
              {int.status === "placeholder" && (
                <p className="text-xs font-mono text-yellow-500 mt-2">⚠ NOT CONNECTED — Configure in settings</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
