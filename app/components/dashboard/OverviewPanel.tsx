"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/app/components/ui/card";
import { RecentTickets } from "@/app/components/recent-tickets";
import { TeamPerformance } from "@/app/components/team-performance";
import { SystemMetrics } from "@/src/entities/models/metrics.entity";
import { useTeamPerformance } from "@/app/hooks/use-team-performance";

interface OverviewPanelProps {
  metrics: SystemMetrics | null;
}

export function OverviewPanel({ metrics }: OverviewPanelProps) {
  const { isLoading: teamLoading, teamPerformance, error: teamError } = useTeamPerformance();
  
  const totalTickets = Object.values(metrics?.ticketStats?.statusCounts ?? {}).reduce(
    (acc, curr) => (acc as number) + (curr as number),
    0,
  );

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
      <Card className="col-span-4">
        <CardHeader>
          <CardTitle>Recent Tickets</CardTitle>
          <CardDescription>The latest tickets that require your attention</CardDescription>
        </CardHeader>
        <CardContent>
          <RecentTickets />
        </CardContent>
      </Card>
      <Card className="col-span-3">
        <CardHeader>
          <CardTitle>Team Performance</CardTitle>
          <CardDescription>Resolution rates by team for the current month</CardDescription>
        </CardHeader>
        <CardContent>
          {teamLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
            </div>
          ) : teamError ? (
            <div className="text-sm text-muted-foreground py-8 text-center">
              Failed to load team performance data
            </div>
          ) : (
            <TeamPerformance
              metrics={{
                teams: teamPerformance,
              }}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
