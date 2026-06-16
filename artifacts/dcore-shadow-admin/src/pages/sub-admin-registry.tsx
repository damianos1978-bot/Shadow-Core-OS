import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const BUCKET_SHORT: Record<string, string> = {
  SHADOW_ADMIN_CORE: "SHADOW", FILE_MANAGER_CHAT_VAULT: "VAULT",
  DCORE_CONSTRUCTION: "CONSTR", ESTIMATOR_QUOTES_PDF: "ESTIMTR",
  WEBSITE_SEO_MARKETING: "SEO/WEB", TRADING_FINANCE: "TRADING",
  ECOMMERCE_PRODUCT_SYSTEMS: "ECOMM", FISHING_APP: "FISHING",
  PERSONAL_ADMIN_BUSINESS: "PERSONAL", DUPERELE: "DUPERELE",
};

export default function SubAdminRegistry() {
  const { data: admins = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/sub-admins"],
    queryFn: () => fetch("/api/sub-admins").then(r => r.json()),
  });

  if (isLoading) return <div className="p-6 font-mono text-muted-foreground">ŁADOWANIE SUB-ADMINÓW...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-mono tracking-widest text-primary">SUB-ADMIN REGISTRY</h1>
        <p className="text-sm text-muted-foreground font-mono mt-1">AGENCI AI ZARZĄDZAJĄCY BUCKETAMI D-CORE</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {admins.map((admin: any) => (
          <Card key={admin.id} className="border-l-4 border-l-primary hover:border-primary transition-colors">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-mono text-muted-foreground mb-1">AGENT #{admin.id}</p>
                  <CardTitle className="text-base font-mono text-primary">{admin.name}</CardTitle>
                  <p className="text-xs font-mono text-muted-foreground mt-1">{admin.role}</p>
                </div>
                <div className="flex flex-col gap-1 items-end">
                  <Badge variant={admin.status === "active" ? "default" : "secondary"} className="font-mono text-xs">
                    {admin.status === "active" ? "● ONLINE" : admin.status.toUpperCase()}
                  </Badge>
                  {admin.performanceScore !== null && (
                    <span className="text-xs font-mono text-primary">{admin.performanceScore}% PERF</span>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-xs font-mono text-muted-foreground mb-2">PRZYPISANE BUCKETY:</p>
                <div className="flex flex-wrap gap-1">
                  {(admin.assignedBuckets ?? []).map((b: string) => (
                    <span key={b} className="text-xs font-mono px-2 py-0.5 bg-primary/10 text-primary rounded border border-primary/20">
                      {BUCKET_SHORT[b] ?? b}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-mono text-muted-foreground mb-2">MOŻLIWOŚCI:</p>
                <div className="flex flex-wrap gap-1">
                  {(admin.capabilities ?? []).map((c: string) => (
                    <span key={c} className="text-xs font-mono px-2 py-0.5 bg-muted text-muted-foreground rounded">
                      {c.replace(/_/g, " ")}
                    </span>
                  ))}
                </div>
              </div>
              {admin.performanceScore !== null && (
                <div>
                  <div className="flex justify-between text-xs font-mono mb-1">
                    <span className="text-muted-foreground">WYDAJNOŚĆ</span>
                    <span className="text-primary">{admin.performanceScore}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-muted rounded overflow-hidden">
                    <div className="h-full bg-primary transition-all" style={{ width: `${admin.performanceScore}%` }} />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
