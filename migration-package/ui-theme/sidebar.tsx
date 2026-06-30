import { Link, useLocation } from "wouter";
import { 
  Activity, 
  TerminalSquare, 
  FolderKanban, 
  Users, 
  Cpu, 
  Vault, 
  FileCode2, 
  AlertTriangle, 
  ListTodo, 
  Network, 
  BookOpen, 
  Plug, 
  Database,
  History
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useGetAutomationStatus } from "@workspace/api-client-react";

const NAV_ITEMS = [
  { href: "/", label: "Command Center", icon: TerminalSquare },
  { href: "/projects", label: "Project Registry", icon: FolderKanban },
  { href: "/sub-admins", label: "Sub-Admins", icon: Users },
  { href: "/modules", label: "Module Factory", icon: Cpu },
  { href: "/chat-vault", label: "Chat Vault", icon: Vault },
  { href: "/transfer-blocks", label: "Transfer Blocks", icon: FileCode2 },
  { href: "/audit", label: "Risk & Conflict", icon: AlertTriangle },
  { href: "/backlog", label: "Dev Backlog", icon: ListTodo },
  { href: "/hubs", label: "Hub Manager", icon: Network },
  { href: "/lessons", label: "Lessons Log", icon: BookOpen },
  { href: "/integrations", label: "Integrations", icon: Plug },
  { href: "/index", label: "Master Index", icon: Database },
  { href: "/automation", label: "Auto Logs", icon: History },
];

export function Sidebar() {
  const [location] = useLocation();
  const { data: autoStatus } = useGetAutomationStatus();

  const isHealthy = !autoStatus?.engines?.some(e => e.status === 'error');

  return (
    <div className="flex flex-col w-64 border-r border-border bg-card h-screen fixed left-0 top-0">
      <div className="p-4 border-b border-border flex items-center justify-between">
        <div className="font-display font-bold text-primary tracking-wider flex items-center gap-2">
          <Activity className={cn("w-5 h-5", isHealthy ? "text-primary" : "text-destructive", "animate-pulse")} />
          D-CORE OS
        </div>
      </div>
      
      <div className="p-2 border-b border-border bg-background/50 text-xs font-mono text-muted-foreground flex justify-between px-4">
        <span>SYS.STATUS:</span>
        <span className={isHealthy ? "text-primary" : "text-destructive"}>
          {isHealthy ? "ONLINE" : "DEGRADED"}
        </span>
      </div>

      <nav className="flex-1 overflow-y-auto p-2 space-y-1">
        {NAV_ITEMS.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href} className="block">
              <div
                className={cn(
                  "flex items-center gap-3 px-3 py-2 text-sm font-mono transition-colors border-l-2",
                  isActive
                    ? "bg-primary/10 text-primary border-primary glow-primary"
                    : "text-muted-foreground border-transparent hover:text-foreground hover:bg-accent hover:border-border"
                )}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </div>
            </Link>
          );
        })}
      </nav>
      
      <div className="p-4 border-t border-border text-xs font-mono text-muted-foreground text-center">
        v0.9.4-SHADOW
      </div>
    </div>
  );
}
