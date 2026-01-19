import { Progress } from "@/app/components/ui/progress";

interface TeamPerformanceProps {
  metrics?: {
    teams?: Array<{
      name: string;
      resolved: number;
      total: number;
      rate: number;
    }>;
  };
}

export function TeamPerformance({ metrics }: TeamPerformanceProps) {
  const teams = metrics?.teams ?? [];

  if (teams.length === 0) {
    return (
      <div className="flex items-center justify-center py-8 text-sm text-muted-foreground">
        No team data available
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {teams.map((team) => (
        <div
          key={team.name}
          className="space-y-2"
        >
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">{team.name}</span>
            <span className="text-muted-foreground">
              {team.resolved}/{team.total} resolved
            </span>
          </div>
          <Progress
            value={team.rate}
            className="h-2"
          />
          <div className="text-xs text-muted-foreground text-right">
            {team.rate.toFixed(1)}% completion rate
          </div>
        </div>
      ))}
    </div>
  );
}
