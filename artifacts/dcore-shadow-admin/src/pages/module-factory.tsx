import { useListModules } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Cpu } from "lucide-react";

export default function ModuleFactory() {
  const { data: modules, isLoading } = useListModules();

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-display font-bold tracking-wider">MODULE FACTORY</h1>

      <Card>
        <CardHeader>
          <CardTitle className="font-mono text-sm tracking-widest text-muted-foreground flex items-center gap-2">
            <Cpu className="w-4 h-4 text-primary" />
            MODULES
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? <div className="animate-pulse h-64 bg-muted/20 rounded" /> : (
            <div className="divide-y divide-border">
              {modules?.map(m => (
                <div key={m.id} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="font-bold flex items-center gap-2">
                      {m.name} 
                      <span className="text-[10px] bg-primary/20 text-primary px-1 font-mono rounded">v{m.version || '1.0'}</span>
                    </div>
                    <div className="text-xs text-muted-foreground font-mono">{m.type} | {m.projectName || 'UNLINKED'}</div>
                  </div>
                  <div className="text-right flex items-center gap-4">
                    {m.autoEnabled && <span className="text-xs text-success font-mono border border-success/30 px-1">AUTO: ON</span>}
                    <div className="text-sm font-mono bg-accent px-2 py-1 rounded text-accent-foreground inline-block">{m.status}</div>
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
