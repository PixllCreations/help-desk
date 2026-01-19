import type { NextRequest } from "next/server";

export interface MetricData {
  name: string;
  value: number;
  tags?: Record<string, string>;
  timestamp?: Date;
}

export class MonitoringService {
  private static instance: MonitoringService;
  private metrics: MetricData[] = [];

  static getInstance(): MonitoringService {
    if (!MonitoringService.instance) {
      MonitoringService.instance = new MonitoringService();
    }
    return MonitoringService.instance;
  }

  recordMetric(metric: MetricData) {
    this.metrics.push({
      ...metric,
      timestamp: metric.timestamp || new Date(),
    });

    // Send to monitoring service (DataDog, New Relic, etc.)
    this.sendToMonitoringService(metric);
  }

  recordApiCall(request: NextRequest, duration: number, status: number) {
    this.recordMetric({
      name: "api.request.duration",
      value: duration,
      tags: {
        method: request.method,
        path: request.nextUrl.pathname,
        status: status.toString(),
      },
    });
  }

  recordDatabaseQuery(query: string, duration: number) {
    this.recordMetric({
      name: "database.query.duration",
      value: duration,
      tags: {
        query_type: this.extractQueryType(query),
      },
    });
  }

  recordError(error: Error, context?: Record<string, any>) {
    this.recordMetric({
      name: "error.count",
      value: 1,
      tags: {
        error_type: error.name,
        error_message: error.message,
        ...context,
      },
    });

    // Send to error tracking service (Sentry, Bugsnag, etc.)
    this.sendToErrorTracking(error, context);
  }

  private extractQueryType(query: string): string {
    const trimmed = query.trim().toLowerCase();
    if (trimmed.startsWith("select")) return "select";
    if (trimmed.startsWith("insert")) return "insert";
    if (trimmed.startsWith("update")) return "update";
    if (trimmed.startsWith("delete")) return "delete";
    return "other";
  }

  private async sendToMonitoringService(metric: MetricData) {
    if (process.env.NODE_ENV === "production") {
      // Implementation for your monitoring service
      // Example: DataDog, New Relic, CloudWatch, etc.
    }
  }

  private async sendToErrorTracking(error: Error, context?: Record<string, any>) {
    if (process.env.NODE_ENV === "production") {
      // Implementation for error tracking service
      // Example: Sentry, Bugsnag, etc.
    }
  }
}

export const monitoring = MonitoringService.getInstance();
