import { useState, useEffect } from "react";
import { SystemMetrics } from "@/src/entities/models/metrics.entity";
import { getSystemMetricsAction } from "@/app/actions/analytics/metrics";
import { generateReportAction } from "@/app/actions/analytics/reports";

export function useDashboardMetrics() {
  const [isLoading, setIsLoading] = useState(true);
  const [metrics, setMetrics] = useState<SystemMetrics | null>(null);
  const [error, setError] = useState<string | null>(null);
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

  return { isLoading, metrics, error, ticketVolumeTotal };
}

export function useReportGeneration() {
  const [generatingReport, setGeneratingReport] = useState<string | null>(null);
  const [lastGenerated, setLastGenerated] = useState<string | null>(null);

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

  return { generatingReport, lastGenerated, generateReport };
}

export function useDataExport() {
  const [generatingExport, setGeneratingExport] = useState<string | null>(null);
  const [lastExported, setLastExported] = useState<string | null>(null);

  const exportData = async (
    format: string,
    metrics: SystemMetrics | null,
    error: string | null,
  ) => {
    setGeneratingExport(format);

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

      setLastExported(`Data exported as ${format.toUpperCase()} successfully!`);
      setTimeout(() => setLastExported(null), 3000);
    } catch (error) {
      setLastExported("Export failed. Please try again.");
      setTimeout(() => setLastExported(null), 3000);
    } finally {
      setGeneratingExport(null);
    }
  };

  return { generatingExport, lastExported, exportData };
}
