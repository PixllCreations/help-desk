"use server";

import { SystemMetrics } from "@/src/entities/models/metrics.entity";
import { z } from "zod";

const ReportTypeSchema = z.enum(["performance", "sla", "team", "category", "response", "trend"]);

const ExportFormatSchema = z.enum(["pdf", "excel", "csv"]);

export async function generateReportAction(type: string) {
  const parsed = ReportTypeSchema.safeParse(type);
  if (!parsed.success) {
    throw new Error("Invalid report type");
  }

  const response = await fetch(`/api/metrics/report?type=${type}`);
  const result = await response.json();

  if (!result.success) {
    throw new Error(result.error ?? "Failed to generate report");
  }

  return result.data;
}

export async function exportDataAction(format: string, metrics: SystemMetrics, error: boolean) {
  const parsed = ExportFormatSchema.safeParse(format);
  if (!parsed.success) {
    throw new Error("Invalid export format");
  }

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

  const today = new Date().toISOString().split("T")[0];

  switch (format) {
    case "pdf": {
      return {
        content:
          `Helpdesk Dashboard Export - ${today}\n\n` +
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
          `Data Source: ${error ? "Fallback Data" : "Database"}`,
        filename: `dashboard_export_${today}.txt`,
        mimeType: "text/plain",
      };
    }
    case "excel": {
      return {
        content:
          `Date,Metric,Value\n` +
          `${today},Total Tickets,${totalTickets}\n` +
          `${today},Open Tickets,${statusCounts.OPEN ?? 0}\n` +
          `${today},Created Today,${createdInRange}\n` +
          `${today},SLA Breaches,${overdue.length}\n` +
          `${today},Avg Response Time,${avgResponseTime.toFixed(1)}\n` +
          `${today},Avg Resolution Time,${avgResolutionTime.toFixed(1)}\n` +
          `${today},Monday Volume,${ticketVolumeTrends.monday}\n` +
          `${today},Tuesday Volume,${ticketVolumeTrends.tuesday}\n` +
          `${today},Wednesday Volume,${ticketVolumeTrends.wednesday}\n` +
          `${today},Thursday Volume,${ticketVolumeTrends.thursday}\n` +
          `${today},Friday Volume,${ticketVolumeTrends.friday}`,
        filename: `dashboard_export_${today}.csv`,
        mimeType: "text/csv",
      };
    }
    case "csv": {
      return {
        content:
          `Metric,Value\n` +
          `Total Tickets,${totalTickets}\n` +
          `Open Tickets,${statusCounts.OPEN ?? 0}\n` +
          `Created Today,${createdInRange}\n` +
          `SLA Breaches,${overdue.length}\n` +
          `Avg Response Time,${avgResponseTime.toFixed(1)}\n` +
          `Avg Resolution Time,${avgResolutionTime.toFixed(1)}`,
        filename: `dashboard_summary_${today}.csv`,
        mimeType: "text/csv",
      };
    }
  }
}
