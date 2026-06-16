import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { Plus, X, Link } from "lucide-react";

const BUCKETS = [
  "SHADOW_ADMIN_CORE","FILE_MANAGER_CHAT_VAULT","DCORE_CONSTRUCTION",
  "ESTIMATOR_QUOTES_PDF","WEBSITE_SEO_MARKETING","TRADING_FINANCE",
  "ECOMMERCE_PRODUCT_SYSTEMS","FISHING_APP","PERSONAL_ADMIN_BUSINESS","DUPERELE",
];

export default function TransferBlockIndex() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ blockId: "", title: "", content: "", bucket: BUCKETS[0], scalVersion: "SCAL-v1.0" });

  const { data: blocks = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/transfer-blocks"],
    queryFn: () => fetch("/api/transfer-blocks").then(r => r.json()),
  });

  const addBlock = useMutation({
    mutationFn: (data: any) => fetch("/api/transfer-blocks", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).then(r => r.json()),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["/api/transfer-blocks"] }); setShowForm(false); },
  });

  if (isLoading) return <div className="p-6 text-muted-foreground font-mono">ŁADOWANIE TRANSFER BLOCKÓW...</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-mono tracking-widest text-primary">TRANSFER BLOCK INDEX</h1>
          <p className="text-sm text-muted-foreground font-mono mt-1">DCORE_CHAT_TRANSFER_BLOCK — INDEKS KONTROLNY</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="font-mono">{blocks.length} BLOKÓW</Badge>
          <button onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded font-mono text-sm hover:opacity-90">
            <Plus className="w-4 h-4" /> NOWY BLOK
          </button>
        </div>
      </div>

      {showForm && (
        <Card className="border-primary">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="font-mono text-sm">NOWY TRANSFER BLOCK</CardTitle>
              <button onClick={() => setShowForm(false)}><X className="w-4 h-4" /></button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <input value={form.blockId} onChange={e => setForm(f => ({ ...f, blockId: e.target.value }))}
                placeholder="ID np. DCTB-006-TRADING" className="bg-background border border-border rounded px-3 py-2 text-sm font-mono" />
              <input value={form.scalVersion} onChange={e => setForm(f => ({ ...f, scalVersion: e.target.value }))}
                placeholder="SCAL-v1.0" className="bg-background border border-border rounded px-3 py-2 text-sm font-mono" />
            </div>
            <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              placeholder="Tytuł transfer bloku..." className="w-full bg-background border border-border rounded px-3 py-2 text-sm font-mono" />
            <textarea value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
              placeholder="Treść bloku (SCAL format)..." rows={4}
              className="w-full bg-background border border-border rounded px-3 py-2 text-sm font-mono resize-none" />
            <select value={form.bucket} onChange={e => setForm(f => ({ ...f, bucket: e.target.value }))}
              className="w-full bg-background border border-border rounded px-3 py-2 text-sm font-mono">
              {BUCKETS.map(b => <option key={b} value={b}>{b.replace(/_/g, " ")}</option>)}
            </select>
            <button onClick={() => form.blockId && form.title && addBlock.mutate(form)}
              className="px-4 py-2 bg-primary text-primary-foreground rounded font-mono text-sm hover:opacity-90 disabled:opacity-50"
              disabled={!form.blockId || !form.title || addBlock.isPending}>
              {addBlock.isPending ? "ZAPISUJĘ..." : "UTWÓRZ BLOK"}
            </button>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4">
        {blocks.map((block: any) => (
          <Card key={block.id} className="border-l-4 border-l-primary hover:border-primary transition-colors">
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <span className="text-xs font-mono text-primary/60 bg-primary/10 px-2 py-0.5 rounded">{block.blockId}</span>
                    <span className="text-xs font-mono text-muted-foreground">{block.scalVersion ?? "—"}</span>
                  </div>
                  <CardTitle className="text-sm font-mono">{block.title}</CardTitle>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <Badge variant={block.status === "active" ? "default" : "secondary"} className="font-mono text-xs">
                    {block.status?.toUpperCase()}
                  </Badge>
                  {block.autoGenerated && <Badge variant="outline" className="font-mono text-xs">AUTO</Badge>}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-xs font-mono text-muted-foreground bg-muted/50 p-3 rounded leading-relaxed border-l-2 border-primary/30">
                {block.content}
              </p>
              <div className="flex gap-4 mt-3 text-xs font-mono text-muted-foreground flex-wrap">
                <span className="text-foreground font-bold">{block.bucket?.replace(/_/g, " ")}</span>
                <span className="flex items-center gap-1">
                  <Link className="w-3 h-3" /> {(block.linkedChatEntryIds ?? []).length} CHAT REFS
                </span>
                <span>{(block.linkedProjectIds ?? []).length} PROJEKTÓW</span>
                <span>{new Date(block.createdAt).toLocaleDateString("pl-PL")}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
