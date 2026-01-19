import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { Download, FileText, BarChart3, PieChart, Users, Clock, TrendingUp } from "lucide-react";
import { SystemMetrics } from "@/src/entities/models/metrics.entity";

interface ReportsPanelProps {
  metrics: SystemMetrics | null;
  error: string | null;
  generatingReport: string | null;
  generatingExport: string | null;
  generateReport: (reportType: string) => void;
  exportData: (format: string, metrics: SystemMetrics | null, error: string | null) => void;
}

export function ReportsPanel({
  metrics,
  error,
  generatingReport,
  generatingExport,
  generateReport,
  exportData,
}: ReportsPanelProps) {
  const reportTypes = [
    {
      id: "performance",
      title: "Performance Summary",
      description: "Comprehensive overview of helpdesk performance metrics",
      icon: FileText,
    },
    {
      id: "sla",
      title: "SLA Compliance",
      description: "Service level agreement tracking and breach analysis",
      icon: BarChart3,
    },
    {
      id: "team",
      title: "Team Performance",
      description: "Individual and team performance analytics",
      icon: Users,
    },
    {
      id: "category",
      title: "Category Analysis",
      description: "Ticket distribution and trend analysis by category",
      icon: PieChart,
    },
    {
      id: "response",
      title: "Response Time Analysis",
      description: "Detailed analysis of response and resolution times",
      icon: Clock,
    },
    {
      id: "trend",
      title: "Trend Analysis",
      description: "Long-term trends and seasonal patterns",
      icon: TrendingUp,
    },
  ];

  const exportFormats = [
    { id: "pdf", label: "Export as PDF" },
    { id: "excel", label: "Export as Excel" },
    { id: "csv", label: "Export as CSV" },
  ];

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {reportTypes.map(({ id, title, description, icon: Icon }) => (
          <Card key={id}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Icon className="h-5 w-5" />
                {title}
              </CardTitle>
              <CardDescription>{description}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                className="w-full"
                onClick={() => generateReport(id)}
                disabled={generatingReport === id}
              >
                <Download className="h-4 w-4 mr-2" />
                {generatingReport === id ? "Generating..." : "Generate Report"}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Export Options</CardTitle>
          <CardDescription>Download dashboard data in your preferred format</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2 flex-wrap">
            {exportFormats.map(({ id, label }) => (
              <Button
                key={id}
                variant="outline"
                onClick={() => exportData(id, metrics, error)}
                disabled={generatingExport === id}
              >
                <Download className="h-4 w-4 mr-2" />
                {generatingExport === id ? "Exporting..." : label}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
