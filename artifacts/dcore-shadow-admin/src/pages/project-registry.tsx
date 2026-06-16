import { useListProjects } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FolderKanban } from "lucide-react";

export default function ProjectRegistry() {
  const { data: projects, isLoading } = useListProjects();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-display font-bold tracking-wider">PROJECT REGISTRY</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-mono text-sm tracking-widest text-muted-foreground flex items-center gap-2">
            <FolderKanban className="w-4 h-4 text-primary" />
            ALL PROJECTS
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? <div className="animate-pulse h-64 bg-muted/20 rounded" /> : (
            <div className="divide-y divide-border">
              {projects?.map(p => (
                <div key={p.id} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="font-bold">{p.name}</div>
                    <div className="text-xs text-muted-foreground font-mono">{p.bucket} | {p.subAdminName || 'UNASSIGNED'}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-mono bg-accent px-2 py-1 rounded text-accent-foreground inline-block">{p.status}</div>
                    <div className="text-xs text-primary mt-1">{p.completionPct}%</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
