import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function HubManager() {
  const { data: hubs = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/hubs"],
    queryFn: () => fetch("/api/hubs").then((r) => r.json()),
  });

  const STATUS_COLOR: Record<string, string> = {
    active: "default",
    building: "secondary",
    inactive: "outline",
    archived: "destructive",
  };

  if (isLoading) return <div className="p-6 text-muted-foreground font-mono">LOADING HUBS...</div>;

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-mono tracking-tight">HUB MANAGER</h1>
          <p className="text-sm text-muted-foreground font-mono">D-CORE OPERATIONAL HUBS</p>
        </div>
        <Badge variant="outline" className="font-mono">{hubs.length} HUBS</Badge>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {hubs.map((hub: any) => (
          <Card key={hub.id} className="border-l-4 border-l-primary">
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between">
                <CardTitle className="text-base font-mono">{hub.name}</CardTitle>
                <Badge variant={STATUS_COLOR[hub.status] as any ?? "outline"} className="font-mono text-xs">{hub.status.toUpperCase()}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">{hub.description}</p>
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div>
                  <p className="text-muted-foreground">BUCKET</p>
                  <p className="font-medium">{hub.bucket}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">SUB-ADMIN</p>
                  <p className="font-medium">{hub.subAdminName ?? "UNASSIGNED"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">LINKED PROJECTS</p>
                  <p className="font-medium">{(hub.linkedProjectIds ?? []).length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
