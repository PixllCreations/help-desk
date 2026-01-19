import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/app/components/ui/card";
import { Progress } from "@/app/components/ui/progress";
import { TrendingUp, TrendingDown, BarChart3, Users, Clock, Award, Star } from "lucide-react";
import { SystemMetrics } from "@/src/entities/models/metrics.entity";

interface AnalyticsPanelProps {
  metrics: SystemMetrics | null;
  ticketVolumeTotal: number;
}

export function AnalyticsPanel({ metrics, ticketVolumeTotal }: AnalyticsPanelProps) {
  const totalTickets = Object.values(metrics?.ticketStats?.statusCounts ?? {}).reduce(
    (acc, curr) => (acc as number) + (curr as number),
    0,
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Top Supporter</CardTitle>
            <Star className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {metrics?.ticketStats?.statusCounts?.RESOLVED ?? 0}
            </div>
            <div className="flex items-center text-xs text-muted-foreground">
              <Award className="h-3 w-3 mr-1" />
              {metrics?.ticketStats?.createdInRange ?? 0} tickets resolved this month
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Top Team</CardTitle>
            <Users className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {metrics?.ticketStats?.statusCounts?.OPEN ?? 0}
            </div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 mr-1" />
              {((metrics?.ticketStats?.statusCounts?.OPEN ?? 0) / (totalTickets || 1)) * 100}% open
              rate
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Response Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {metrics?.ticketStats?.avgResponseTime.toFixed(1) ?? "0.0"} hrs
            </div>
            <div className="flex items-center text-xs text-green-600">
              <TrendingDown className="h-3 w-3 mr-1" />
              12% faster than last week
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Resolution Rate</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {metrics?.ticketStats?.avgResolutionTime.toFixed(1) ?? "0.0"}%
            </div>
            <div className="flex items-center text-xs text-green-600">
              <TrendingUp className="h-3 w-3 mr-1" />
              2.1% improvement
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Ticket Volume Trends</CardTitle>
            <CardDescription>Daily ticket creation over the past week</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { day: "Monday", count: metrics?.ticketStats?.ticketVolumeTrends?.monday ?? 0 },
              { day: "Tuesday", count: metrics?.ticketStats?.ticketVolumeTrends?.tuesday ?? 0 },
              { day: "Wednesday", count: metrics?.ticketStats?.ticketVolumeTrends?.wednesday ?? 0 },
              { day: "Thursday", count: metrics?.ticketStats?.ticketVolumeTrends?.thursday ?? 0 },
              { day: "Friday", count: metrics?.ticketStats?.ticketVolumeTrends?.friday ?? 0 },
            ].map(({ day, count }) => (
              <div
                key={day}
                className="space-y-2"
              >
                <div className="flex justify-between text-sm">
                  <span>{day}</span>
                  <span>{count} tickets</span>
                </div>
                <Progress
                  value={(count / ticketVolumeTotal) * 100}
                  className="h-2"
                />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Category Distribution</CardTitle>
            <CardDescription>Tickets by category this month</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {Object.entries(metrics?.ticketStats?.statusCounts ?? {}).map(([status, count]) => (
              <div
                key={status}
                className="flex justify-between items-center"
              >
                <span className="text-sm">{status}</span>
                <div className="flex items-center gap-2">
                  <Progress
                    value={(count / (totalTickets || 1)) * 100}
                    className="w-20 h-2"
                  />
                  <span className="text-sm text-muted-foreground">{count}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
