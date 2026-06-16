import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const IMPACT_COLOR: Record<string, string> = {
  critical: "destructive",
  high: "default",
  medium: "secondary",
  low: "outline",
};

export default function LessonsLog() {
  const { data: lessons = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/lessons"],
    queryFn: () => fetch("/api/lessons").then((r) => r.json()),
  });

  if (isLoading) return <div className="p-6 text-muted-foreground font-mono">LOADING LESSONS...</div>;

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-mono tracking-tight">LESSONS LEARNED LOG</h1>
          <p className="text-sm text-muted-foreground font-mono">AUTO-EXTRACTED & MANUALLY CAPTURED LESSONS</p>
        </div>
        <Badge variant="outline" className="font-mono">{lessons.length} LESSONS</Badge>
      </div>

      <div className="space-y-4">
        {lessons.map((lesson: any) => (
          <Card key={lesson.id} className="border-l-4 border-l-primary">
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between gap-2">
                <CardTitle className="text-base font-mono">{lesson.title}</CardTitle>
                <div className="flex gap-2 flex-shrink-0">
                  <Badge variant={IMPACT_COLOR[lesson.impact] as any ?? "outline"} className="font-mono text-xs">{lesson.impact.toUpperCase()} IMPACT</Badge>
                  {lesson.autoExtracted && <Badge variant="secondary" className="font-mono text-xs">AUTO-EXTRACTED</Badge>}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground leading-relaxed border-l-2 border-border pl-3">{lesson.content}</p>
              <div className="flex gap-4 mt-3 text-xs font-mono text-muted-foreground">
                <span>CATEGORY: <span className="text-foreground uppercase">{lesson.category}</span></span>
                {lesson.linkedProjectId && <span>PROJECT: <span className="text-foreground">{lesson.linkedProjectId}</span></span>}
                <span>{new Date(lesson.createdAt).toLocaleDateString()}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
