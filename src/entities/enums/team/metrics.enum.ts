import { z } from "zod";

export enum ReportType {
  Performance = "performance",
  SLA = "sla",
  Team = "team",
  Category = "category",
  Response = "response",
}

export const ReportTypeSchema = z.nativeEnum(ReportType);

export enum MetricsType {
  Tickets = "tickets",
  Team = "team",
}

export const MetricsTypeSchema = z.nativeEnum(MetricsType);

export enum ExportFormat {
  PDF = "pdf",
  Excel = "xlsx",
  CSV = "csv",
}

export const ExportFormatSchema = z.nativeEnum(ExportFormat);
