import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { Plus, X, AlertTriangle, AlertCircle, HelpCircle, CheckCircle2 } from "lucide-react";

const BUCKETS = [
  "SHADOW_ADMIN_CORE","FILE_MANAGER_CHAT_VAULT","DCORE_CONSTRUCTION",
  "ESTIMATOR_QUOTES_PDF","WEBSITE_SEO_MARKETING","TRADING_FINANCE",
  "ECOMMERCE_PRODUCT_SYSTEMS","FISHING_APP","PERSONAL_ADMIN_BUSINESS","DUPERELE",
];

const TYPE_ICON: Record<string, JSX.Element> = {
  risk: <AlertTriangle className="w-4 h-4 text-orange-500" />,
  conflict: <AlertCircle className="w-4 h-4 text-red-500" />,
  missing: <HelpCircle className="w-4 h-4 text-yellow-500" />,
};

const SEV_BORDER: Record<string, string> = {
  critical: "border-l-red-500", high: "border-l-orange-500",
  medium: "border-l-yellow-500", low: "border-l-muted",
};

const SEV_COLOR: Record<string, string> = {
  critical: "destructive", high: "destructive", medium: "default", low: "secondary",
};

export default function RiskConflictAuditor() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState<"all" | "risk" | "conflict" | "missing">("all");
  const [form, setForm] = useState({ title: "", description: "", type: "risk", severity: "medium", bucket: BUCKETS[0] });

  const { data: items = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/risks"],
    queryFn: () => fetch("/api/risks").then(r => r.json()),
  });
  const { data: summary } = useQuery<any>({
    queryKey: ["/api/risks/audit-summary"],
    queryFn: () => fetch("/api/risks/audit-summary").then(r => r.json()),
  });

  const addRisk = useMutation({
    mutationFn: (data: any) => fetch("/api/risks", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).then(r => r.json()),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["/api/risks"] }); qc.invalidateQueries({ queryKey: ["/api/risks/audit-summary"] }); setShowForm(false); },
  });

  const resolveRisk = useMutation({
    mutationFn: (id: number) => fetch(`/api/risks/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "resolved" }) }).then(r => r.json()),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/risks"] }),
  });

  const open = items.filter((r: any) => r.status === "open" && (filter === "all" || r.type === filter));
  const resolved = items.filter((r: any) => r.status === "resolved");

  if (isLoading) return <div className="p-6 text-muted-foreground font-mono">SKANOWANIE RYZYK...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-mono tracking-widest text-primary">RISK / CONFLICT AUDITOR</h1>
          <p className="text-sm text-muted-foreground font-mono mt-1">AUTO-WYKRYTE I RĘCZNIE DODANE RYZYKA</p>
        </div>
        <button onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded font-mono text-sm hover:opacity-90">
          <Plus className="w-4 h-4" /> ZGŁOŚ RYZYKO
        </button>
      </div>

      {summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "OTWARTE RYZYKA", value: summary.risks, color: "text-orange-500", type: "risk" as const },
            { label: "KONFLIKTY", value: summary.conflicts, color: "text-red-500", type: "conflict" as const },
            { label: "BRAKUJĄCE INFO", value: summary.missing, color: "text-yellow-500", type: "missing" as const },
            { label: "KRYTYCZNE", value: summary.bySeverity?.critical ?? 0, color: "text-destructive", type: "all" as const },
          ].map((s) => (
            <Card key={s.label} className={`cursor-pointer hover:border-primary transition-colors ${filter === s.type ? "border-primary" : ""}`}
              onClick={() => setFilter(s.type)}>
              <CardContent className="pt-4">
                <p className="text-xs font-mono text-muted-foreground">{s.label}</p>
                <p className={`text-3xl font-bold font-mono ${s.color}`}>{s.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {showForm && (
        <Card className="border-primary">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="font-mono text-sm">ZGŁOŚ NOWE RYZYKO / KONFLIKT</CardTitle>
              <button onClick={() => setShowForm(false)}><X className="w-4 h-4" /></button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              placeholder="Tytuł ryzyka..." className="w-full bg-background border border-border rounded px-3 py-2 text-sm font-mono" />
            <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              placeholder="Opis..." rows={2}
              className="w-full bg-background border border-border rounded px-3 py-2 text-sm font-mono resize-none" />
            <div className="grid grid-cols-3 gap-3">
              <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
                className="bg-background border border-border rounded px-3 py-2 text-sm font-mono">
                <option value="risk">RYZYKO</option>
                <option value="conflict">KONFLIKT</option>
                <option value="missing">BRAKUJĄCE INFO</option>
              </select>
              <select value={form.severity} onChange={e => setForm(f => ({ ...f, severity: e.target.value }))}
                className="bg-background border border-border rounded px-3 py-2 text-sm font-mono">
                {["critical","high","medium","low"].map(s => <option key={s} value={s}>{s.toUpperCase()}</option>)}
              </select>
              <select value={form.bucket} onChange={e => setForm(f => ({ ...f, bucket: e.target.value }))}
                className="bg-background border border-border rounded px-3 py-2 text-sm font-mono">
                {BUCKETS.map(b => <option key={b} value={b}>{b.replace(/_/g, " ")}</option>)}
              </select>
            </div>
            <button onClick={() => form.title && addRisk.mutate(form)}
              className="px-4 py-2 bg-primary text-primary-foreground rounded font-mono text-sm hover:opacity-90 disabled:opacity-50"
              disabled={!form.title || addRisk.isPending}>
              {addRisk.isPending ? "ZAPISUJĘ..." : "ZAPISZ"}
            </button>
          </CardContent>
        </Card>
      )}

      <div className="flex gap-2">
        {(["all","risk","conflict","missing"] as const).map(t => (
          <button key={t} onClick={() => setFilter(t)}
            className={`text-xs font-mono px-3 py-1 rounded border transition-colors ${filter === t ? "bg-primary text-primary-foreground border-primary" : "border-border hover:border-primary"}`}>
            {t === "all" ? "WSZYSTKIE" : t === "risk" ? "RYZYKA" : t === "conflict" ? "KONFLIKTY" : "BRAKI"}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {open.map((r: any) => (
          <Card key={r.id} className={`border-l-4 ${SEV_BORDER[r.severity] ?? "border-l-muted"}`}>
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2">
                  {TYPE_ICON[r.type]}
                  <CardTitle className="text-sm font-mono">{r.title}</CardTitle>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Badge variant={SEV_COLOR[r.severity] as any ?? "default"} className="font-mono text-xs">{r.severity.toUpperCase()}</Badge>
                  {r.autoDetected && <Badge variant="secondary" className="font-mono text-xs">AUTO</Badge>}
                  <button onClick={() => resolveRisk.mutate(r.id)}
                    className="text-xs font-mono px-2 py-1 border border-green-500 text-green-500 rounded hover:bg-green-500/10 transition-colors">
                    ROZWIĄŻ
                  </button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{r.description}</p>
              <div className="flex gap-4 mt-2 text-xs font-mono text-muted-foreground">
                {r.projectName && <span>PROJEKT: <span className="text-foreground">{r.projectName}</span></span>}
                {r.bucket && <span>BUCKET: <span className="text-foreground">{r.bucket.replace(/_/g, " ")}</span></span>}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {resolved.length > 0 && (
        <div className="space-y-2">
          <h2 className="text-xs font-mono font-bold text-muted-foreground tracking-widest border-b border-border pb-1">
            ROZWIĄZANE ({resolved.length})
          </h2>
          {resolved.map((r: any) => (
            <div key={r.id} className="flex items-center gap-2 p-3 rounded border border-border opacity-50">
              <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
              <span className="font-mono text-sm line-through">{r.title}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
