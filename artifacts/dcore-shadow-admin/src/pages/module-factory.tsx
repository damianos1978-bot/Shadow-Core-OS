import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { Plus, X, Cpu, Zap } from "lucide-react";

const STATUS_COLOR: Record<string, string> = {
  deployed: "default", testing: "secondary", in_development: "secondary",
  concept: "outline", deprecated: "destructive",
};

const STATUS_LABELS: Record<string, string> = {
  deployed: "WDROŻONY", testing: "TESTOWANIE", in_development: "W BUDOWIE",
  concept: "KONCEPCJA", deprecated: "PRZESTARZAŁY",
};

export default function ModuleFactory() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", type: "automation", description: "", status: "concept", autoEnabled: false });

  const { data: modules = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/modules"],
    queryFn: () => fetch("/api/modules").then(r => r.json()),
  });

  const addModule = useMutation({
    mutationFn: (data: any) => fetch("/api/modules", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).then(r => r.json()),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["/api/modules"] }); setShowForm(false); },
  });

  const deployed = modules.filter((m: any) => m.status === "deployed");
  const inProgress = modules.filter((m: any) => ["testing", "in_development"].includes(m.status));
  const concept = modules.filter((m: any) => m.status === "concept");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-mono tracking-widest text-primary">MODULE FACTORY</h1>
          <p className="text-sm text-muted-foreground font-mono mt-1">{modules.length} MODUŁÓW — {deployed.length} WDROŻONYCH</p>
        </div>
        <button onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded font-mono text-sm hover:opacity-90">
          <Plus className="w-4 h-4" /> NOWY MODUŁ
        </button>
      </div>

      {showForm && (
        <Card className="border-primary">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="font-mono text-sm">DODAJ NOWY MODUŁ</CardTitle>
              <button onClick={() => setShowForm(false)}><X className="w-4 h-4" /></button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder="Nazwa modułu..." className="w-full bg-background border border-border rounded px-3 py-2 text-sm font-mono" />
            <input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              placeholder="Opis modułu..." className="w-full bg-background border border-border rounded px-3 py-2 text-sm font-mono" />
            <div className="grid grid-cols-2 gap-3">
              <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
                className="bg-background border border-border rounded px-3 py-2 text-sm font-mono">
                {["automation","data_processor","document_gen","trading","analysis","integration"].map(t =>
                  <option key={t} value={t}>{t.replace(/_/g, " ").toUpperCase()}</option>)}
              </select>
              <div className="flex items-center gap-2 px-3 py-2 border border-border rounded">
                <input type="checkbox" id="auto" checked={form.autoEnabled}
                  onChange={e => setForm(f => ({ ...f, autoEnabled: e.target.checked }))} />
                <label htmlFor="auto" className="text-sm font-mono cursor-pointer">AUTO ENABLED</label>
              </div>
            </div>
            <button onClick={() => form.name && addModule.mutate(form)}
              className="px-4 py-2 bg-primary text-primary-foreground rounded font-mono text-sm hover:opacity-90 disabled:opacity-50"
              disabled={!form.name || addModule.isPending}>
              {addModule.isPending ? "ZAPISUJĘ..." : "UTWÓRZ MODUŁ"}
            </button>
          </CardContent>
        </Card>
      )}

      {[
        { label: "WDROŻONE", items: deployed, color: "border-l-green-500" },
        { label: "W PRODUKCJI", items: inProgress, color: "border-l-yellow-500" },
        { label: "KONCEPCJE", items: concept, color: "border-l-muted" },
      ].filter(g => g.items.length > 0).map(group => (
        <div key={group.label} className="space-y-3">
          <h2 className="text-xs font-mono font-bold text-muted-foreground tracking-widest border-b border-border pb-1">
            {group.label} ({group.items.length})
          </h2>
          <div className="grid gap-3 md:grid-cols-2">
            {group.items.map((m: any) => (
              <Card key={m.id} className={`border-l-4 ${group.color} hover:border-primary transition-colors`}>
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2 flex-1">
                      <Cpu className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-mono font-bold text-sm">{m.name}</p>
                          {m.version && <span className="text-xs font-mono text-primary/60">v{m.version}</span>}
                        </div>
                        {m.description && <p className="text-xs text-muted-foreground mt-1">{m.description}</p>}
                        <div className="flex gap-2 mt-2 text-xs font-mono text-muted-foreground">
                          <span>{m.type?.replace(/_/g, " ").toUpperCase()}</span>
                          {m.projectName && <span>— {m.projectName}</span>}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1 items-end flex-shrink-0">
                      <Badge variant={STATUS_COLOR[m.status] as any ?? "outline"} className="font-mono text-xs">
                        {STATUS_LABELS[m.status] ?? m.status}
                      </Badge>
                      {m.autoEnabled && (
                        <span className="text-xs font-mono text-green-500 flex items-center gap-1">
                          <Zap className="w-3 h-3" /> AUTO
                        </span>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
