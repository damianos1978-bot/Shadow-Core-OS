import { useListChatEntries } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Vault } from "lucide-react";

export default function ChatKnowledgeVault() {
  const { data: chats, isLoading } = useListChatEntries();

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-display font-bold tracking-wider">CHAT KNOWLEDGE VAULT</h1>

      <Card>
        <CardHeader>
          <CardTitle className="font-mono text-sm tracking-widest text-muted-foreground flex items-center gap-2">
            <Vault className="w-4 h-4 text-primary" />
            VAULT ENTRIES
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? <div className="animate-pulse h-64 bg-muted/20 rounded" /> : (
            <div className="grid grid-cols-2 gap-4">
              {chats?.map(c => (
                <Card key={c.id} className="bg-background/50">
                  <CardContent className="p-4 space-y-3">
                    <div className="flex justify-between items-start">
                      <div className="font-bold text-sm">{c.title}</div>
                      {c.autoClassified && <span className="text-[10px] text-primary border border-primary px-1 rounded font-mono">AUTO</span>}
                    </div>
                    <div className="text-xs text-muted-foreground font-mono">{c.bucket}</div>
                    
                    <div className="space-y-2 pt-2 border-t border-border/50">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-muted-foreground">RELIABILITY</span>
                        <span className={c.reliabilityScore > 80 ? "text-success" : "text-warning"}>{c.reliabilityScore}%</span>
                      </div>
                      <div className="w-full h-1 bg-muted rounded overflow-hidden">
                        <div className="h-full bg-primary" style={{ width: `${c.reliabilityScore}%` }} />
                      </div>
                      
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-muted-foreground">COMPLETENESS</span>
                        <span>{c.completenessScore}%</span>
                      </div>
                      <div className="w-full h-1 bg-muted rounded overflow-hidden">
                        <div className="h-full bg-primary" style={{ width: `${c.completenessScore}%` }} />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
