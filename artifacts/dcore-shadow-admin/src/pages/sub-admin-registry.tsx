import { useListSubAdmins } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users } from "lucide-react";

export default function SubAdminRegistry() {
  const { data: admins, isLoading } = useListSubAdmins();

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-display font-bold tracking-wider">SUB-ADMIN REGISTRY</h1>
      
      <div className="grid grid-cols-3 gap-6">
        {isLoading ? <div className="col-span-3 animate-pulse h-64 bg-muted/20 rounded" /> : (
          admins?.map(admin => (
            <Card key={admin.id}>
              <CardHeader>
                <CardTitle className="flex justify-between items-start">
                  <span className="font-display tracking-wider text-primary">{admin.name}</span>
                  <span className="text-xs font-mono px-2 py-1 bg-accent rounded">{admin.status}</span>
                </CardTitle>
                <div className="text-sm text-muted-foreground font-mono">{admin.role}</div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="text-xs text-muted-foreground mb-1 font-mono">PERFORMANCE</div>
                  <div className="text-2xl font-bold font-mono text-primary">{admin.performanceScore || 0}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground mb-1 font-mono">BUCKETS</div>
                  <div className="flex flex-wrap gap-1">
                    {admin.assignedBuckets?.map(b => (
                      <span key={b} className="text-[10px] bg-secondary px-1.5 py-0.5 rounded text-secondary-foreground">{b}</span>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
