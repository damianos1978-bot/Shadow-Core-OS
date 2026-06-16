import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { CheckCircle2, AlertTriangle, AlertCircle, Plus, X } from "lucide-react";

const BUCKETS = [
  "SHADOW_ADMIN_CORE","FILE_MANAGER_CHAT_VAULT","DCORE_CONSTRUCTION",
  "ESTIMATOR_QUOTES_PDF","WEBSITE_SEO_MARKETING","TRADING_FINANCE",
  "ECOMMERCE_PRODUCT_SYSTEMS","FISHING_APP","PERSONAL_ADMIN_BUSINESS","DUPERELE",
];

const HEALTH_ICON: Record<string, JSX.Element> = {
  green: <CheckCircle2 className="w-4 h-4 text-green-500" />,
  yellow: <AlertCircle className="w-4 h-4 text-yellow-500" />,
  red: <AlertTriangle className="w-4 h-4 text-red-500" />,
};

const STATUS_COLOR: Record<string, string> = {
  active: "default", planning: "secondary", on_hold: "outline",
  completed: "outline", cancelled: "destructive",
};

const PRI_COLOR: Record<string, string> = {
  critical: "destructive", high: "destructive", medium: "default", low: "secondary",
};

export default function ProjectRegistry() {
  const qc = useQueryClient();
  const [filterBucket, setFilterBucket] = useState("ALL");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", bucket: BUCKETS[0], priority: "medium" });

  const { data: projects = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/projects"],
    queryFn: () => fetch("/api/projects").then(r => r.json()),
  });

  const addProject = useMutation({
    mutationFn: (data: any) => fetch("/api/projects", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).then(r => r.json()),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["/api/projects"] }); setShowForm(false); setForm({ name: "", description: "", bucket: BUCKETS[0], priority: "medium" }); },
  });

  const filtered = filterBucket === "ALL" ? projects : projects.filter((p: any) => p.bucket === filterBucket);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-mono tracking-widest text-primary">PROJECT REGISTRY</h1>
          <p className="text-sm text-muted-foreground font-mono mt-1">{projects.length} PROJEKTÓW W SYSTEMIE</p>
        </div>
        <button onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded font-mono text-sm hover:opacity-90 transition-opacity">
          <Plus className="w-4 h-4" /> NOWY PROJEKT
        </button>
      </div>

      {showForm && (
        <Card className="border-primary">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="font-mono text-sm">DODAJ NOWY PROJEKT</CardTitle>
              <button onClick={() => setShowForm(false)}><X className="w-4 h-4" /></button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder="Nazwa projektu..." className="w-full bg-background border border-border rounded px-3 py-2 text-sm font-mono" />
            <input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              placeholder="Opis projektu..." className="w-full bg-background border border-border rounded px-3 py-2 text-sm font-mono" />
            <div className="grid grid-cols-2 gap-3">
              <select value={form.bucket} onChange={e => setForm(f => ({ ...f, bucket: e.target.value }))}
                className="bg-background border border-border rounded px-3 py-2 text-sm font-mono">
                {BUCKETS.map(b => <option key={b} value={b}>{b.replace(/_/g, " ")}</option>)}
              </select>
              <select value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}
                className="bg-background border border-border rounded px-3 py-2 text-sm font-mono">
                {["critical","high","medium","low"].map(p => <option key={p} value={p}>{p.toUpperCase()}</option>)}
              </select>
            </div>
            <button onClick={() => form.name && addProject.mutate(form)}
              className="px-4 py-2 bg-primary text-primary-foreground rounded font-mono text-sm hover:opacity-90 disabled:opacity-50"
              disabled={!form.name || addProject.isPending}>
              {addProject.isPending ? "ZAPISUJĘ..." : "ZAPISZ PROJEKT"}
            </button>
          </CardContent>
        </Card>
      )}

      <div className="flex gap-2 flex-wrap">
        {["ALL", ...BUCKETS].map(b => (
          <button key={b} onClick={() => setFilterBucket(b)}
            className={`text-xs font-mono px-2 py-1 rounded border transition-colors ${filterBucket === b ? "bg-primary text-primary-foreground border-primary" : "bg-background border-border hover:border-primary"}`}>
            {b === "ALL" ? "WSZYSTKIE" : b.replace(/_/g, " ")}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="font-mono text-muted-foreground p-6">ŁADOWANIE PROJEKTÓW...</div>
      ) : (
        <div className="space-y-3">
          {filtered.map((p: any) => (
            <Card key={p.id} className="hover:border-primary transition-colors">
              <CardContent className="pt-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 flex-1">
                    <div className="mt-0.5">{HEALTH_ICON[p.health] ?? HEALTH_ICON.yellow}</div>
                    <div className="flex-1">
                      <p className="font-bold font-mono">{p.name}</p>
                      {p.description && <p className="text-xs text-muted-foreground mt-0.5">{p.description}</p>}
                      <div className="flex gap-3 mt-2 text-xs font-mono text-muted-foreground flex-wrap">
                        <span>{p.bucket?.replace(/_/g, " ")}</span>
                        {p.subAdminName && <span>SUB-ADMIN: {p.subAdminName}</span>}
                        {(p.tags ?? []).map((t: string) => <span key={t} className="text-primary/70">#{t}</span>)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <div className="text-right">
                      <div className="w-24 h-2 bg-muted rounded overflow-hidden mb-1">
                        <div className="h-full bg-primary transition-all" style={{ width: `${p.completionPct}%` }} />
                      </div>
                      <p className="text-xs font-mono text-muted-foreground">{p.completionPct}%</p>
                    </div>
                    <Badge variant={STATUS_COLOR[p.status] as any ?? "outline"} className="font-mono text-xs">{p.status?.toUpperCase()}</Badge>
                    <Badge variant={PRI_COLOR[p.priority] as any ?? "outline"} className="font-mono text-xs">{p.priority?.toUpperCase()}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
