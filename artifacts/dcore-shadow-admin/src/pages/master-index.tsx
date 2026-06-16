import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";

const ENTITY_COLOR: Record<string, string> = {
  project: "default",
  task: "secondary",
  risk: "destructive",
  chat_entry: "outline",
  transfer_block: "default",
};

const BUCKETS = [
  "ALL", "SHADOW_ADMIN_CORE", "FILE_MANAGER_CHAT_VAULT", "DCORE_CONSTRUCTION",
  "ESTIMATOR_QUOTES_PDF", "WEBSITE_SEO_MARKETING", "TRADING_FINANCE",
  "ECOMMERCE_PRODUCT_SYSTEMS", "FISHING_APP", "PERSONAL_ADMIN_BUSINESS", "DUPERELE",
];

export default function MasterIndex() {
  const [selectedBucket, setSelectedBucket] = useState("ALL");
  const [selectedType, setSelectedType] = useState("ALL");

  const { data: entries = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/master-index", selectedBucket],
    queryFn: () => {
      const params = new URLSearchParams();
      if (selectedBucket !== "ALL") params.set("bucket", selectedBucket);
      return fetch(`/api/master-index?${params}`).then((r) => r.json());
    },
  });

  const { data: stats = [] } = useQuery<any[]>({
    queryKey: ["/api/master-index/stats"],
    queryFn: () => fetch("/api/master-index/stats").then((r) => r.json()),
  });

  const filtered = selectedType === "ALL" ? entries : entries.filter((e: any) => e.entityType === selectedType);

  if (isLoading) return <div className="p-6 text-muted-foreground font-mono">REBUILDING MASTER INDEX...</div>;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-mono tracking-tight">MASTER INDEX</h1>
        <p className="text-sm text-muted-foreground font-mono">COMPLETE D-CORE ENTITY INDEX — {entries.length} ENTRIES</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {stats.slice(0, 5).map((s: any) => (
          <Card key={s.bucket} className="cursor-pointer hover:border-primary transition-colors" onClick={() => setSelectedBucket(s.bucket)}>
            <CardContent className="pt-3 pb-3">
              <p className="text-xs font-mono text-muted-foreground truncate">{s.bucket.replace(/_/g, " ")}</p>
              <p className="text-xl font-bold font-mono text-primary">{s.totalEntries}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex gap-2 flex-wrap">
        {BUCKETS.map((b) => (
          <button key={b} onClick={() => setSelectedBucket(b)}
            className={`text-xs font-mono px-2 py-1 rounded border transition-colors ${selectedBucket === b ? "bg-primary text-primary-foreground border-primary" : "bg-background border-border hover:border-primary"}`}>
            {b === "ALL" ? "ALL BUCKETS" : b.replace(/_/g, " ")}
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        {["ALL", "project", "task", "risk", "chat_entry", "transfer_block"].map((t) => (
          <button key={t} onClick={() => setSelectedType(t)}
            className={`text-xs font-mono px-2 py-1 rounded border transition-colors ${selectedType === t ? "bg-primary text-primary-foreground border-primary" : "bg-background border-border hover:border-primary"}`}>
            {t.toUpperCase().replace("_", " ")}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {filtered.map((entry: any) => (
          <div key={`${entry.entityType}-${entry.entityId}`} className="flex items-center justify-between p-3 rounded border hover:border-primary transition-colors bg-card">
            <div className="flex items-center gap-3">
              <Badge variant={ENTITY_COLOR[entry.entityType] as any ?? "outline"} className="font-mono text-xs w-28 justify-center">{entry.entityType.toUpperCase().replace("_", " ")}</Badge>
              <span className="font-mono text-sm">{entry.title}</span>
            </div>
            <div className="flex items-center gap-3 text-xs font-mono text-muted-foreground">
              <span className="hidden md:block">{entry.bucket?.replace(/_/g, " ")}</span>
              <span>{entry.status?.toUpperCase()}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
