import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { Plus, X, Search } from "lucide-react";

const BUCKETS = [
  "SHADOW_ADMIN_CORE","FILE_MANAGER_CHAT_VAULT","DCORE_CONSTRUCTION",
  "ESTIMATOR_QUOTES_PDF","WEBSITE_SEO_MARKETING","TRADING_FINANCE",
  "ECOMMERCE_PRODUCT_SYSTEMS","FISHING_APP","PERSONAL_ADMIN_BUSINESS","DUPERELE",
];

export default function ChatKnowledgeVault() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [filterBucket, setFilterBucket] = useState("ALL");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", content: "", bucket: BUCKETS[0], sourceType: "chatgpt", sourceTrace: "", reliabilityScore: 80, completenessScore: 70, tags: "" });

  const { data: entries = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/chat-vault"],
    queryFn: () => fetch("/api/chat-vault").then(r => r.json()),
  });

  const addEntry = useMutation({
    mutationFn: (data: any) => fetch("/api/chat-vault", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).then(r => r.json()),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["/api/chat-vault"] }); setShowForm(false); },
  });

  const filtered = entries.filter((e: any) => {
    const matchBucket = filterBucket === "ALL" || e.bucket === filterBucket;
    const matchSearch = !search || e.title.toLowerCase().includes(search.toLowerCase()) || (e.content ?? "").toLowerCase().includes(search.toLowerCase());
    return matchBucket && matchSearch;
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-mono tracking-widest text-primary">CHAT KNOWLEDGE VAULT</h1>
          <p className="text-sm text-muted-foreground font-mono mt-1">WSZYSTKIE CHATY = ŹRÓDŁO WIEDZY</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="font-mono">{entries.length} WPISÓW</Badge>
          <button onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded font-mono text-sm hover:opacity-90">
            <Plus className="w-4 h-4" /> DODAJ WPIS
          </button>
        </div>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Szukaj w vault..." className="w-full bg-background border border-border rounded pl-10 pr-3 py-2 text-sm font-mono" />
        </div>
      </div>

      <div className="flex gap-2 flex-wrap">
        {["ALL", ...BUCKETS].map(b => (
          <button key={b} onClick={() => setFilterBucket(b)}
            className={`text-xs font-mono px-2 py-1 rounded border transition-colors ${filterBucket === b ? "bg-primary text-primary-foreground border-primary" : "border-border hover:border-primary"}`}>
            {b === "ALL" ? "WSZYSTKIE" : b.replace(/_/g, " ")}
          </button>
        ))}
      </div>

      {showForm && (
        <Card className="border-primary">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="font-mono text-sm">NOWY WPIS DO VAULT</CardTitle>
              <button onClick={() => setShowForm(false)}><X className="w-4 h-4" /></button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              placeholder="Tytuł wpisu..." className="w-full bg-background border border-border rounded px-3 py-2 text-sm font-mono" />
            <textarea value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
              placeholder="Treść / streszczenie chatu..." rows={4}
              className="w-full bg-background border border-border rounded px-3 py-2 text-sm font-mono resize-none" />
            <div className="grid grid-cols-2 gap-3">
              <select value={form.bucket} onChange={e => setForm(f => ({ ...f, bucket: e.target.value }))}
                className="bg-background border border-border rounded px-3 py-2 text-sm font-mono">
                {BUCKETS.map(b => <option key={b} value={b}>{b.replace(/_/g, " ")}</option>)}
              </select>
              <input value={form.sourceTrace} onChange={e => setForm(f => ({ ...f, sourceTrace: e.target.value }))}
                placeholder="Źródło np. Session #3..." className="bg-background border border-border rounded px-3 py-2 text-sm font-mono" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-mono text-muted-foreground">WIARYGODNOŚĆ: {form.reliabilityScore}%</label>
                <input type="range" min="0" max="100" value={form.reliabilityScore}
                  onChange={e => setForm(f => ({ ...f, reliabilityScore: parseInt(e.target.value) }))}
                  className="w-full mt-1" />
              </div>
              <div>
                <label className="text-xs font-mono text-muted-foreground">KOMPLETNOŚĆ: {form.completenessScore}%</label>
                <input type="range" min="0" max="100" value={form.completenessScore}
                  onChange={e => setForm(f => ({ ...f, completenessScore: parseInt(e.target.value) }))}
                  className="w-full mt-1" />
              </div>
            </div>
            <input value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))}
              placeholder="Tagi (oddzielone przecinkami)..." className="w-full bg-background border border-border rounded px-3 py-2 text-sm font-mono" />
            <button onClick={() => form.title && addEntry.mutate({ ...form, tags: form.tags.split(",").map(t => t.trim()).filter(Boolean) })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded font-mono text-sm hover:opacity-90 disabled:opacity-50"
              disabled={!form.title || addEntry.isPending}>
              {addEntry.isPending ? "ZAPISUJĘ..." : "DODAJ DO VAULT"}
            </button>
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <div className="font-mono text-muted-foreground">ŁADOWANIE VAULT...</div>
      ) : (
        <div className="space-y-4">
          {filtered.map((entry: any) => (
            <Card key={entry.id} className="hover:border-primary transition-colors">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-mono text-primary/60 bg-primary/10 px-2 py-0.5 rounded">{entry.sourceType?.toUpperCase()}</span>
                      {entry.autoClassified && <span className="text-xs font-mono text-green-500">AUTO-SKLASYFIKOWANE</span>}
                    </div>
                    <CardTitle className="text-sm font-mono">{entry.title}</CardTitle>
                    {entry.sourceTrace && <p className="text-xs text-muted-foreground mt-1">Źródło: {entry.sourceTrace}</p>}
                  </div>
                  <Badge variant="outline" className="font-mono text-xs flex-shrink-0">{entry.bucket?.replace(/_/g, " ")}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {entry.content && (
                  <p className="text-xs text-muted-foreground leading-relaxed bg-muted/30 p-3 rounded border-l-2 border-primary/30 line-clamp-3">
                    {entry.content}
                  </p>
                )}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="flex justify-between text-xs font-mono mb-1">
                      <span className="text-muted-foreground">WIARYGODNOŚĆ</span>
                      <span className={entry.reliabilityScore > 80 ? "text-green-500" : "text-yellow-500"}>{entry.reliabilityScore}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-muted rounded overflow-hidden">
                      <div className="h-full bg-primary" style={{ width: `${entry.reliabilityScore}%` }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-mono mb-1">
                      <span className="text-muted-foreground">KOMPLETNOŚĆ</span>
                      <span>{entry.completenessScore}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-muted rounded overflow-hidden">
                      <div className="h-full bg-primary" style={{ width: `${entry.completenessScore}%` }} />
                    </div>
                  </div>
                </div>
                {(entry.tags ?? []).length > 0 && (
                  <div className="flex gap-1 flex-wrap">
                    {(entry.tags as string[]).map((t: string) => (
                      <span key={t} className="text-xs font-mono px-2 py-0.5 bg-muted rounded text-muted-foreground">#{t}</span>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
