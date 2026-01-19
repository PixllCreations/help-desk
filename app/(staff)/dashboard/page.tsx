"use client";

import { DashboardStats } from "@/app/components/dashboard-stats";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/app/components/ui/tabs";
import { AlertTriangle, CheckCircle } from "lucide-react";

import {
  useDashboardMetrics,
  useDataExport,
  useReportGeneration,
} from "@/app/hooks/use-dashboard-metrics";

import { OverviewPanel } from "@/app/components/dashboard/OverviewPanel";
import { AnalyticsPanel } from "@/app/components/dashboard/AnalyticsPanel";
import { ReportsPanel } from "@/app/components/dashboard/ReportsPanel";

export default function DashboardPage() {
  const { isLoading, metrics, error, ticketVolumeTotal } = useDashboardMetrics();
  const { generatingReport, lastGenerated, generateReport } = useReportGeneration();
  const { generatingExport, lastExported, exportData } = useDataExport();

  // Calculate total tickets for stats
  const totalTickets = Object.values(metrics?.ticketStats?.statusCounts ?? {}).reduce(
    (acc, curr) => (acc as number) + (curr as number),
    0,
  );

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
          Welcome to your helpdesk dashboard. Here&apos;s an overview of your support operations.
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
            total: totalTickets,
            open: metrics?.ticketStats?.statusCounts?.OPEN ?? 0,
            resolvedToday: metrics?.ticketStats?.createdInRange ?? 0,
            slaBreaches: metrics?.ticketStats?.overdue?.length ?? 0,
          },
        }}
      />

      {(lastGenerated || lastExported) && (
        <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-md">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <span className="text-sm text-green-800">{lastGenerated || lastExported}</span>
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
          <OverviewPanel metrics={metrics} />
        </TabsContent>

        <TabsContent
          value="analytics"
          className="space-y-4"
        >
          <AnalyticsPanel
            metrics={metrics}
            ticketVolumeTotal={ticketVolumeTotal}
          />
        </TabsContent>

        <TabsContent
          value="reports"
          className="space-y-4"
        >
          <ReportsPanel
            metrics={metrics}
            error={error}
            generatingReport={generatingReport}
            generatingExport={generatingExport}
            generateReport={generateReport}
            exportData={exportData}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
