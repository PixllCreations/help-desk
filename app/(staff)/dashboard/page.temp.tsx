"use client";

import { DashboardStats } from "@/app/components/dashboard-stats";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/app/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/app/components/ui/tabs";
import { RecentTickets } from "@/app/components/recent-tickets";
import { TeamPerformance } from "@/app/components/team-performance";
import { Button } from "@/app/components/ui/button";
import { Progress } from "@/app/components/ui/progress";
import {
  TrendingUp,
  TrendingDown,
  Download,
  FileText,
  BarChart3,
  PieChart,
  Users,
  Clock,
  Award,
  Star,
  CheckCircle,
  AlertTriangle,
} from "lucide-react";
import { useState, useEffect } from "react";
import { SystemMetrics } from "@/src/entities/models/metrics.entity";
import { generateReportAction } from "@/app/actions/analytics/reports";
import { getSystemMetricsAction } from "@/app/actions/analytics/metrics";

export default function DashboardPage() {
  const [generatingReport, setGeneratingReport] = useState<string | null>(null);
  const [lastGenerated, setLastGenerated] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [metrics, setMetrics] = useState<SystemMetrics | null>(null);
  const [ticketVolumeTotal, setTicketVolumeTotal] = useState<number>(0);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const result = (await getSystemMetricsAction()) as SystemMetrics;

        setMetrics(result);
        setTicketVolumeTotal(
          result.ticketStats.ticketVolumeTrends?.monday +
            result.ticketStats.ticketVolumeTrends?.tuesday +
            result.ticketStats.ticketVolumeTrends?.wednesday +
            result.ticketStats.ticketVolumeTrends?.thursday +
            result.ticketStats.ticketVolumeTrends?.friday +
            result.ticketStats.ticketVolumeTrends?.saturday +
            result.ticketStats.ticketVolumeTrends?.sunday,
        );
        setError(null);
      } catch (err) {
        console.error(err);
        setError("Unable to fetch metrics. Showing fallback data.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchMetrics();
  }, []);

  const generateReport = async (reportType: string) => {
    setGeneratingReport(reportType);

    try {
      const result = await generateReportAction(reportType);

      if (!result.success) {
        console.error(result.error);
        throw new Error(result.error ?? "Failed to generate report");
      }

      const report = result.data;

      // Create downloadable content
      const reportContent = `
${report.title}
Generated: ${new Date().toLocaleDateString()}

${Object.entries(report.data)
  .map(
    ([key, value]) =>
      `${key.replace(/([A-Z])/g, " $1").replace(/^./, (str) => str.toUpperCase())}: ${value}`,
  )
  .join("\n")}

---
This report was generated from the Helpdesk Dashboard.
Data Source: ${error ? "Fallback Data" : "Database"}
      `.trim();

      // Create and download file
      const blob = new Blob([reportContent], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${report.title.replace(/\s+/g, "_").toLowerCase()}_${
        new Date().toISOString().split("T")[0]
      }.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setLastGenerated(`${report.title} downloaded successfully!`);
      setTimeout(() => setLastGenerated(null), 3000);
    } catch (error) {
      setLastGenerated("Failed to generate report. Please try again.");
      setTimeout(() => setLastGenerated(null), 3000);
    } finally {
      setGeneratingReport(null);
    }
  };

  const exportData = async (format: string) => {
    setGeneratingReport(format);

    try {
      if (!metrics) {
        throw new Error("No metrics data available");
      }

      const {
        statusCounts,
        createdInRange,
        avgResponseTime,
        avgResolutionTime,
        overdue,
        ticketVolumeTrends,
      } = metrics.ticketStats;

      const totalTickets = Object.values(statusCounts).reduce(
        (acc, curr) => (acc as number) + (curr as number),
        0,
      );

      let content = "";
      let filename = "";
      let mimeType = "";

      switch (format) {
        case "pdf":
          content =
            `Helpdesk Dashboard Export - ${new Date().toLocaleDateString()}\n\n` +
            `Summary:\n` +
            `Total Tickets: ${totalTickets}\n` +
            `Open Tickets: ${statusCounts.OPEN ?? 0}\n` +
            `Created Today: ${createdInRange}\n` +
            `SLA Breaches: ${overdue.length}\n` +
            `Avg Response Time: ${avgResponseTime.toFixed(1)} hours\n` +
            `Avg Resolution Time: ${avgResolutionTime.toFixed(1)} hours\n\n` +
            `Ticket Volume Trends:\n` +
            `Monday: ${ticketVolumeTrends.monday}\n` +
            `Tuesday: ${ticketVolumeTrends.tuesday}\n` +
            `Wednesday: ${ticketVolumeTrends.wednesday}\n` +
            `Thursday: ${ticketVolumeTrends.thursday}\n` +
            `Friday: ${ticketVolumeTrends.friday}\n\n` +
            `Data Source: ${error ? "Fallback Data" : "Database"}`;
          filename = `dashboard_export_${new Date().toISOString().split("T")[0]}.txt`;
          mimeType = "text/plain";
          break;
        case "excel":
          content =
            `Date,Metric,Value\n` +
            `${new Date().toISOString().split("T")[0]},Total Tickets,${totalTickets}\n` +
            `${new Date().toISOString().split("T")[0]},Open Tickets,${statusCounts.OPEN ?? 0}\n` +
            `${new Date().toISOString().split("T")[0]},Created Today,${createdInRange}\n` +
            `${new Date().toISOString().split("T")[0]},SLA Breaches,${overdue.length}\n` +
            `${new Date().toISOString().split("T")[0]},Avg Response Time,${avgResponseTime.toFixed(
              1,
            )}\n` +
            `${
              new Date().toISOString().split("T")[0]
            },Avg Resolution Time,${avgResolutionTime.toFixed(1)}\n` +
            `${new Date().toISOString().split("T")[0]},Monday Volume,${
              ticketVolumeTrends.monday
            }\n` +
            `${new Date().toISOString().split("T")[0]},Tuesday Volume,${
              ticketVolumeTrends.tuesday
            }\n` +
            `${new Date().toISOString().split("T")[0]},Wednesday Volume,${
              ticketVolumeTrends.wednesday
            }\n` +
            `${new Date().toISOString().split("T")[0]},Thursday Volume,${
              ticketVolumeTrends.thursday
            }\n` +
            `${new Date().toISOString().split("T")[0]},Friday Volume,${ticketVolumeTrends.friday}`;
          filename = `dashboard_export_${new Date().toISOString().split("T")[0]}.csv`;
          mimeType = "text/csv";
          break;
        case "csv":
          content =
            `Metric,Value\n` +
            `Total Tickets,${totalTickets}\n` +
            `Open Tickets,${statusCounts.OPEN ?? 0}\n` +
            `Created Today,${createdInRange}\n` +
            `SLA Breaches,${overdue.length}\n` +
            `Avg Response Time,${avgResponseTime.toFixed(1)}\n` +
            `Avg Resolution Time,${avgResolutionTime.toFixed(1)}`;
          filename = `dashboard_summary_${new Date().toISOString().split("T")[0]}.csv`;
          mimeType = "text/csv";
          break;
      }

      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setLastGenerated(`Data exported as ${format.toUpperCase()} successfully!`);
      setTimeout(() => setLastGenerated(null), 3000);
    } catch (error) {
      setLastGenerated("Export failed. Please try again.");
      setTimeout(() => setLastGenerated(null), 3000);
    } finally {
      setGeneratingReport(null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome to your helpdesk dashboard. Here's an overview of your support operations.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
          <AlertTriangle className="h-4 w-4 text-yellow-600" />
          <span className="text-sm text-yellow-800">{error}</span>
        </div>
      )}

      <DashboardStats
        metrics={{
          ticketStats: {
            total: Object.values(metrics?.ticketStats?.statusCounts ?? {}).reduce(
              (acc, curr) => (acc as number) + (curr as number),
              0,
            ),
            open: metrics?.ticketStats?.statusCounts?.OPEN ?? 0,
            resolvedToday: metrics?.ticketStats?.createdInRange ?? 0,
            slaBreaches: metrics?.ticketStats?.overdue?.length ?? 0,
          },
        }}
      />

      {lastGenerated && (
        <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-md">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <span className="text-sm text-green-800">{lastGenerated}</span>
        </div>
      )}

      <Tabs
        defaultValue="overview"
        className="space-y-4"
      >
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        <TabsContent
          value="overview"
          className="space-y-4"
        >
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
                <TeamPerformance
                  metrics={{
                    teams: [
                      {
                        name: "Support Team",
                        resolved: metrics?.ticketStats?.createdInRange ?? 0,
                        total: Object.values(metrics?.ticketStats?.statusCounts ?? {}).reduce(
                          (acc, curr) => (acc as number) + (curr as number),
                          0,
                        ),
                        rate:
                          ((metrics?.ticketStats?.createdInRange ?? 0) /
                            (Object.values(metrics?.ticketStats?.statusCounts ?? {}).reduce(
                              (acc, curr) => (acc as number) + (curr as number),
                              0,
                            ) || 1)) *
                          100,
                      },
                    ],
                  }}
                />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent
          value="analytics"
          className="space-y-4"
        >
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
                  {((metrics?.ticketStats?.statusCounts?.OPEN ?? 0) /
                    (Object.values(metrics?.ticketStats?.statusCounts ?? {}).reduce(
                      (acc, curr) => (acc as number) + (curr as number),
                      0,
                    ) || 1)) *
                    100}
                  % open rate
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
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Monday</span>
                    <span>{metrics?.ticketStats?.ticketVolumeTrends?.monday ?? 0} tickets</span>
                  </div>
                  <Progress
                    value={
                      ((metrics?.ticketStats?.ticketVolumeTrends?.monday ?? 0) /
                        ticketVolumeTotal) *
                      100
                    }
                    className="h-2"
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Tuesday</span>
                    <span>{metrics?.ticketStats?.ticketVolumeTrends?.tuesday ?? 0} tickets</span>
                  </div>
                  <Progress
                    value={
                      ((metrics?.ticketStats?.ticketVolumeTrends?.tuesday ?? 0) /
                        ticketVolumeTotal) *
                      100
                    }
                    className="h-2"
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Wednesday</span>
                    <span>{metrics?.ticketStats?.ticketVolumeTrends?.wednesday ?? 0} tickets</span>
                  </div>
                  <Progress
                    value={
                      ((metrics?.ticketStats?.ticketVolumeTrends?.wednesday ?? 0) /
                        ticketVolumeTotal) *
                      100
                    }
                    className="h-2"
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Thursday</span>
                    <span>{metrics?.ticketStats?.ticketVolumeTrends?.thursday ?? 0} tickets</span>
                  </div>
                  <Progress
                    value={
                      ((metrics?.ticketStats?.ticketVolumeTrends?.thursday ?? 0) /
                        ticketVolumeTotal) *
                      100
                    }
                    className="h-2"
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Friday</span>
                    <span>{metrics?.ticketStats?.ticketVolumeTrends?.friday ?? 0} tickets</span>
                  </div>
                  <Progress
                    value={
                      ((metrics?.ticketStats?.ticketVolumeTrends?.friday ?? 0) /
                        ticketVolumeTotal) *
                      100
                    }
                    className="h-2"
                  />
                </div>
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
                        value={
                          (count /
                            (Object.values(metrics?.ticketStats?.statusCounts ?? {}).reduce(
                              (acc, curr) => acc + curr,
                              0,
                            ) || 1)) *
                          100
                        }
                        className="w-20 h-2"
                      />
                      <span className="text-sm text-muted-foreground">{count}</span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent
          value="reports"
          className="space-y-4"
        >
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Performance Summary
                </CardTitle>
                <CardDescription>
                  Comprehensive overview of helpdesk performance metrics
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  className="w-full"
                  onClick={() => generateReport("performance")}
                  disabled={generatingReport === "performance"}
                >
                  <Download className="h-4 w-4 mr-2" />
                  {generatingReport === "performance" ? "Generating..." : "Generate Report"}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  SLA Compliance
                </CardTitle>
                <CardDescription>
                  Service level agreement tracking and breach analysis
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  className="w-full"
                  onClick={() => generateReport("sla")}
                  disabled={generatingReport === "sla"}
                >
                  <Download className="h-4 w-4 mr-2" />
                  {generatingReport === "sla" ? "Generating..." : "Generate Report"}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Team Performance
                </CardTitle>
                <CardDescription>Individual and team performance analytics</CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  className="w-full"
                  onClick={() => generateReport("team")}
                  disabled={generatingReport === "team"}
                >
                  <Download className="h-4 w-4 mr-2" />
                  {generatingReport === "team" ? "Generating..." : "Generate Report"}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="h-5 w-5" />
                  Category Analysis
                </CardTitle>
                <CardDescription>
                  Ticket distribution and trend analysis by category
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  className="w-full"
                  onClick={() => generateReport("category")}
                  disabled={generatingReport === "category"}
                >
                  <Download className="h-4 w-4 mr-2" />
                  {generatingReport === "category" ? "Generating..." : "Generate Report"}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Response Time Analysis
                </CardTitle>
                <CardDescription>
                  Detailed analysis of response and resolution times
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  className="w-full"
                  onClick={() => generateReport("response")}
                  disabled={generatingReport === "response"}
                >
                  <Download className="h-4 w-4 mr-2" />
                  {generatingReport === "response" ? "Generating..." : "Generate Report"}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Trend Analysis
                </CardTitle>
                <CardDescription>Long-term trends and seasonal patterns</CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  className="w-full"
                  onClick={() => generateReport("trend")}
                  disabled={generatingReport === "trend"}
                >
                  <Download className="h-4 w-4 mr-2" />
                  {generatingReport === "trend" ? "Generating..." : "Generate Report"}
                </Button>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Export Options</CardTitle>
              <CardDescription>Download dashboard data in your preferred format</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2 flex-wrap">
                <Button
                  variant="outline"
                  onClick={() => exportData("pdf")}
                  disabled={generatingReport === "pdf"}
                >
                  <Download className="h-4 w-4 mr-2" />
                  {generatingReport === "pdf" ? "Exporting..." : "Export as PDF"}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => exportData("excel")}
                  disabled={generatingReport === "excel"}
                >
                  <Download className="h-4 w-4 mr-2" />
                  {generatingReport === "excel" ? "Exporting..." : "Export as Excel"}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => exportData("csv")}
                  disabled={generatingReport === "csv"}
                >
                  <Download className="h-4 w-4 mr-2" />
                  {generatingReport === "csv" ? "Exporting..." : "Export as CSV"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
