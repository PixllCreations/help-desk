"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/app/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/app/components/ui/tabs";
import { CalendarIcon, DownloadIcon, FilterIcon, CheckCircle } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { Badge } from "@/app/components/ui/badge";
import { Progress } from "@/app/components/ui/progress";
import { Popover, PopoverContent, PopoverTrigger } from "@/app/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/components/ui/select";
import { Label } from "@/app/components/ui/label";
import { Checkbox } from "@/app/components/ui/checkbox";
import { Calendar } from "@/app/components/ui/calendar";
import { format } from "date-fns";

export default function AnalyticsPage() {
  const [dateRange, setDateRange] = useState("Last 7 days");
  const [selectedCategories, setSelectedCategories] = useState<string[]>(["all"]);
  const [selectedTeams, setSelectedTeams] = useState<string[]>(["all"]);
  const [selectedPriorities, setSelectedPriorities] = useState<string[]>(["all"]);
  const [isExporting, setIsExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState<string | null>(null);
  const [customDateRange, setCustomDateRange] = useState<{
    from: Date | undefined;
    to: Date | undefined;
  }>({
    from: undefined,
    to: undefined,
  });
  const [isCustomRangeOpen, setIsCustomRangeOpen] = useState(false);

  const dateRangeOptions = [
    "Last 7 days",
    "Last 30 days",
    "Last 3 months",
    "Last 6 months",
    "Last year",
    "Custom range",
  ];

  const categories = ["Hardware", "Software", "Network", "Security", "Other"];
  const teams = ["IT Support", "Network", "Security", "Hardware"];
  const priorities = ["Low", "Medium", "High", "Critical"];

  const handleCategoryChange = (category: string, checked: boolean) => {
    if (category === "all") {
      setSelectedCategories(checked ? ["all"] : []);
    } else {
      setSelectedCategories((prev) => {
        const newCategories = checked
          ? [...prev.filter((c) => c !== "all"), category]
          : prev.filter((c) => c !== category);
        return newCategories.length === 0 ? ["all"] : newCategories;
      });
    }
  };

  const handleTeamChange = (team: string, checked: boolean) => {
    if (team === "all") {
      setSelectedTeams(checked ? ["all"] : []);
    } else {
      setSelectedTeams((prev) => {
        const newTeams = checked
          ? [...prev.filter((t) => t !== "all"), team]
          : prev.filter((t) => t !== team);
        return newTeams.length === 0 ? ["all"] : newTeams;
      });
    }
  };

  const handlePriorityChange = (priority: string, checked: boolean) => {
    if (priority === "all") {
      setSelectedPriorities(checked ? ["all"] : []);
    } else {
      setSelectedPriorities((prev) => {
        const newPriorities = checked
          ? [...prev.filter((p) => p !== "all"), priority]
          : prev.filter((p) => p !== priority);
        return newPriorities.length === 0 ? ["all"] : newPriorities;
      });
    }
  };

  const handleExport = async () => {
    setIsExporting(true);

    try {
      // Simulate export process
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Create export data
      const exportData = {
        dateRange,
        filters: {
          categories: selectedCategories,
          teams: selectedTeams,
          priorities: selectedPriorities,
        },
        metrics: {
          avgResolutionTime: "4.2 hours",
          firstResponseTime: "28 minutes",
          slaCompliance: "94.3%",
          customerSatisfaction: "4.8/5",
        },
        ticketVolume: getFilteredTicketVolumeData(),
        responseTime: getFilteredResponseTimeData(),
        slaCompliance: getFilteredSLAComplianceData(),
        categoryDistribution: getFilteredCategoryDistributionData(),
      };

      // Create and download file
      const content = `Analytics Report - ${new Date().toLocaleDateString()}

Date Range: ${dateRange}
Filters Applied:
- Categories: ${selectedCategories.join(", ")}
- Teams: ${selectedTeams.join(", ")}
- Priorities: ${selectedPriorities.join(", ")}

Key Metrics:
- Average Resolution Time: 4.2 hours (-12% from last month)
- First Response Time: 28 minutes (-5% from last month)
- SLA Compliance: 94.3% (+2.1% from last month)
- Customer Satisfaction: 4.8/5 (+0.2 from last month)

Ticket Volume Data:
${getFilteredTicketVolumeData()
  .map((item) => `${item.name}: ${item.value} tickets`)
  .join("\n")}

Response Time Data:
${getFilteredResponseTimeData()
  .map((item) => `${item.name}: ${item.value} minutes`)
  .join("\n")}

SLA Compliance by Team:
${getFilteredSLAComplianceData()
  .map((item) => `${item.name}: ${item.value}%`)
  .join("\n")}

Category Distribution:
${getFilteredCategoryDistributionData()
  .map((item) => `${item.name}: ${item.value} tickets (${item.percentage}%)`)
  .join("\n")}

Generated: ${new Date().toISOString()}
`;

      const blob = new Blob([content], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `analytics_report_${new Date().toISOString().split("T")[0]}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setExportMessage("Analytics report exported successfully!");
      setTimeout(() => setExportMessage(null), 3000);
    } catch (error) {
      setExportMessage("Export failed. Please try again.");
      setTimeout(() => setExportMessage(null), 3000);
    } finally {
      setIsExporting(false);
    }
  };

  // Replace the static data arrays with these filtered functions
  const getFilteredTicketVolumeData = () => {
    const baseData = [
      {
        name: "Mon",
        value: 42,
        categories: { Hardware: 15, Software: 12, Network: 8, Security: 5, Other: 2 },
      },
      {
        name: "Tue",
        value: 38,
        categories: { Hardware: 12, Software: 14, Network: 7, Security: 3, Other: 2 },
      },
      {
        name: "Wed",
        value: 45,
        categories: { Hardware: 18, Software: 15, Network: 6, Security: 4, Other: 2 },
      },
      {
        name: "Thu",
        value: 39,
        categories: { Hardware: 14, Software: 11, Network: 8, Security: 4, Other: 2 },
      },
      {
        name: "Fri",
        value: 47,
        categories: { Hardware: 16, Software: 17, Network: 9, Security: 3, Other: 2 },
      },
      {
        name: "Sat",
        value: 18,
        categories: { Hardware: 6, Software: 5, Network: 4, Security: 2, Other: 1 },
      },
      {
        name: "Sun",
        value: 15,
        categories: { Hardware: 5, Software: 4, Network: 3, Security: 2, Other: 1 },
      },
    ];

    return baseData.map((day) => {
      let filteredValue = 0;
      if (selectedCategories.includes("all")) {
        filteredValue = day.value;
      } else {
        selectedCategories.forEach((category) => {
          if (category !== "all") {
            filteredValue += day.categories[category as keyof typeof day.categories] || 0;
          }
        });
      }

      // Apply date range multiplier with more realistic variations
      let dateMultiplier = 1;
      switch (dateRange) {
        case "Last 7 days":
          dateMultiplier = 1;
          break;
        case "Last 30 days":
          dateMultiplier = 3.8 + Math.random() * 0.8; // 3.8-4.6x
          break;
        case "Last 3 months":
          dateMultiplier = 11.5 + Math.random() * 2.6; // 11.5-14.1x
          break;
        case "Last 6 months":
          dateMultiplier = 23.2 + Math.random() * 4.6; // 23.2-27.8x
          break;
        case "Last year":
          dateMultiplier = 48.1 + Math.random() * 7.8; // 48.1-55.9x
          break;
        case "Custom range":
          if (customDateRange.from && customDateRange.to) {
            const daysDiff = Math.ceil(
              (customDateRange.to.getTime() - customDateRange.from.getTime()) /
                (1000 * 60 * 60 * 24),
            );
            dateMultiplier = Math.max(1, daysDiff / 7); // Scale based on actual days
          }
          break;
        default:
          dateMultiplier = 1;
      }

      return { ...day, value: Math.round(filteredValue * dateMultiplier) };
    });
  };

  const getFilteredResponseTimeData = () => {
    const baseData = [
      { name: "Mon", value: 32 },
      { name: "Tue", value: 28 },
      { name: "Wed", value: 42 },
      { name: "Thu", value: 35 },
      { name: "Fri", value: 30 },
      { name: "Sat", value: 25 },
      { name: "Sun", value: 20 },
    ];

    const teamMultipliers = {
      "IT Support": 0.9,
      Network: 1.2,
      Security: 0.8,
      Hardware: 1.1,
    };

    let multiplier = 1;
    if (!selectedTeams.includes("all")) {
      multiplier =
        selectedTeams.reduce((acc, team) => {
          return acc + (teamMultipliers[team as keyof typeof teamMultipliers] || 1);
        }, 0) / selectedTeams.length;
    }

    return baseData.map((day) => ({
      ...day,
      value: Math.round(day.value * multiplier),
    }));
  };

  const getFilteredSLAComplianceData = () => {
    const baseData = [
      { name: "IT Support", value: 94 },
      { name: "Network", value: 88 },
      { name: "Security", value: 96 },
      { name: "Hardware", value: 91 },
    ];

    if (selectedTeams.includes("all")) {
      return baseData;
    }

    return baseData.filter((team) => selectedTeams.includes(team.name));
  };

  const getFilteredCategoryDistributionData = () => {
    const baseData = [
      { name: "Hardware", value: 35, percentage: 35 },
      { name: "Software", value: 45, percentage: 45 },
      { name: "Network", value: 20, percentage: 20 },
      { name: "Security", value: 15, percentage: 15 },
      { name: "Other", value: 10, percentage: 10 },
    ];

    if (selectedCategories.includes("all")) {
      return baseData;
    }

    const filteredData = baseData.filter((category) => selectedCategories.includes(category.name));
    const total = filteredData.reduce((sum, cat) => sum + cat.value, 0);

    return filteredData.map((cat) => ({
      ...cat,
      percentage: Math.round((cat.value / total) * 100),
    }));
  };

  const getFilteredMetrics = () => {
    const baseMetrics = {
      avgResolutionTime: 4.2,
      firstResponseTime: 28,
      slaCompliance: 94.3,
      customerSatisfaction: 4.8,
    };

    let categoryMultiplier = 1;
    let teamMultiplier = 1;
    let dateMultiplier = 1;

    // Category impact
    if (!selectedCategories.includes("all")) {
      const categoryImpacts = {
        Hardware: 1.2,
        Software: 0.9,
        Network: 1.4,
        Security: 0.8,
        Other: 1.0,
      };
      categoryMultiplier =
        selectedCategories.reduce((acc, cat) => {
          return acc + (categoryImpacts[cat as keyof typeof categoryImpacts] || 1);
        }, 0) / selectedCategories.length;
    }

    // Team impact
    if (!selectedTeams.includes("all")) {
      const teamImpacts = {
        "IT Support": 0.95,
        Network: 1.15,
        Security: 0.85,
        Hardware: 1.05,
      };
      teamMultiplier =
        selectedTeams.reduce((acc, team) => {
          return acc + (teamImpacts[team as keyof typeof teamImpacts] || 1);
        }, 0) / selectedTeams.length;
    }

    // Date range impact - more realistic variations
    switch (dateRange) {
      case "Last 7 days":
        dateMultiplier = 1.0;
        break;
      case "Last 30 days":
        dateMultiplier = 1.05; // Slightly worse over longer period
        break;
      case "Last 3 months":
        dateMultiplier = 1.12; // More variation over time
        break;
      case "Last 6 months":
        dateMultiplier = 1.08; // Some improvement with process optimization
        break;
      case "Last year":
        dateMultiplier = 1.15; // Longer term shows more variation
        break;
      case "Custom range":
        if (customDateRange.from && customDateRange.to) {
          const daysDiff = Math.ceil(
            (customDateRange.to.getTime() - customDateRange.from.getTime()) / (1000 * 60 * 60 * 24),
          );
          // Scale impact based on range length
          dateMultiplier = 1 + (daysDiff / 365) * 0.15; // Max 15% impact for full year
        }
        break;
      default:
        dateMultiplier = 1.0;
    }

    const totalMultiplier = categoryMultiplier * teamMultiplier * dateMultiplier;

    return {
      avgResolutionTime: (baseMetrics.avgResolutionTime * totalMultiplier).toFixed(1),
      firstResponseTime: Math.round(baseMetrics.firstResponseTime * totalMultiplier),
      slaCompliance: Math.min(99.9, baseMetrics.slaCompliance / totalMultiplier).toFixed(1),
      customerSatisfaction: Math.min(
        5.0,
        baseMetrics.customerSatisfaction / totalMultiplier,
      ).toFixed(1),
    };
  };

  // Replace these lines in the component:
  const ticketVolumeData = getFilteredTicketVolumeData();
  const responseTimeData = getFilteredResponseTimeData();
  const slaComplianceData = getFilteredSLAComplianceData();
  const categoryDistributionData = getFilteredCategoryDistributionData();
  const filteredMetrics = getFilteredMetrics();

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
        <p className="text-muted-foreground">Track and analyze helpdesk performance metrics.</p>
      </div>

      {exportMessage && (
        <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-md">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <span className="text-sm text-green-800">{exportMessage}</span>
        </div>
      )}

      {(selectedCategories.length > 0 && !selectedCategories.includes("all")) ||
      (selectedTeams.length > 0 && !selectedTeams.includes("all")) ||
      (selectedPriorities.length > 0 && !selectedPriorities.includes("all")) ? (
        <div className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-200 rounded-md">
          <FilterIcon className="h-4 w-4 text-blue-600" />
          <span className="text-sm text-blue-800">
            Active filters:
            {!selectedCategories.includes("all") && ` Categories: ${selectedCategories.join(", ")}`}
            {!selectedTeams.includes("all") && ` Teams: ${selectedTeams.join(", ")}`}
            {!selectedPriorities.includes("all") && ` Priorities: ${selectedPriorities.join(", ")}`}
          </span>
        </div>
      ) : null}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Popover
            open={isCustomRangeOpen}
            onOpenChange={setIsCustomRangeOpen}
          >
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                size="sm"
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {dateRange === "Custom range" && customDateRange.from && customDateRange.to
                  ? `${format(customDateRange.from, "MMM dd")} - ${format(
                      customDateRange.to,
                      "MMM dd",
                    )}`
                  : dateRange}
              </Button>
            </PopoverTrigger>
            <PopoverContent
              className="w-auto p-0"
              align="start"
            >
              {dateRange === "Custom range" ? (
                <div className="p-4 space-y-4">
                  <div className="space-y-2">
                    <Label>Select Custom Date Range</Label>
                    <Calendar
                      mode="range"
                      selected={{
                        from: customDateRange.from,
                        to: customDateRange.to,
                      }}
                      onSelect={(range) => {
                        setCustomDateRange({
                          from: range?.from,
                          to: range?.to,
                        });
                      }}
                      numberOfMonths={2}
                      className="rounded-md border"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => {
                        setDateRange("Last 7 days");
                        setIsCustomRangeOpen(false);
                      }}
                      variant="outline"
                    >
                      Cancel
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => setIsCustomRangeOpen(false)}
                      disabled={!customDateRange.from || !customDateRange.to}
                    >
                      Apply Range
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="p-4 space-y-2">
                  <Label>Select Date Range</Label>
                  <Select
                    value={dateRange}
                    onValueChange={(value) => {
                      setDateRange(value);
                      if (value !== "Custom range") {
                        setIsCustomRangeOpen(false);
                      }
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {dateRangeOptions.map((option) => (
                        <SelectItem
                          key={option}
                          value={option}
                        >
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </PopoverContent>
          </Popover>

          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                size="sm"
              >
                <FilterIcon className="mr-2 h-4 w-4" />
                Filter
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80">
              <div className="space-y-4">
                <div>
                  <Label className="text-sm font-medium">Categories</Label>
                  <div className="mt-2 space-y-2">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="all-categories"
                        checked={selectedCategories.includes("all")}
                        onCheckedChange={(checked) =>
                          handleCategoryChange("all", checked as boolean)
                        }
                      />
                      <Label
                        htmlFor="all-categories"
                        className="text-sm"
                      >
                        All Categories
                      </Label>
                    </div>
                    {categories.map((category) => (
                      <div
                        key={category}
                        className="flex items-center space-x-2"
                      >
                        <Checkbox
                          id={`category-${category}`}
                          checked={selectedCategories.includes(category)}
                          onCheckedChange={(checked) =>
                            handleCategoryChange(category, checked as boolean)
                          }
                        />
                        <Label
                          htmlFor={`category-${category}`}
                          className="text-sm"
                        >
                          {category}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium">Teams</Label>
                  <div className="mt-2 space-y-2">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="all-teams"
                        checked={selectedTeams.includes("all")}
                        onCheckedChange={(checked) => handleTeamChange("all", checked as boolean)}
                      />
                      <Label
                        htmlFor="all-teams"
                        className="text-sm"
                      >
                        All Teams
                      </Label>
                    </div>
                    {teams.map((team) => (
                      <div
                        key={team}
                        className="flex items-center space-x-2"
                      >
                        <Checkbox
                          id={`team-${team}`}
                          checked={selectedTeams.includes(team)}
                          onCheckedChange={(checked) => handleTeamChange(team, checked as boolean)}
                        />
                        <Label
                          htmlFor={`team-${team}`}
                          className="text-sm"
                        >
                          {team}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium">Priority</Label>
                  <div className="mt-2 space-y-2">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="all-priorities"
                        checked={selectedPriorities.includes("all")}
                        onCheckedChange={(checked) =>
                          handlePriorityChange("all", checked as boolean)
                        }
                      />
                      <Label
                        htmlFor="all-priorities"
                        className="text-sm"
                      >
                        All Priorities
                      </Label>
                    </div>
                    {priorities.map((priority) => (
                      <div
                        key={priority}
                        className="flex items-center space-x-2"
                      >
                        <Checkbox
                          id={`priority-${priority}`}
                          checked={selectedPriorities.includes(priority)}
                          onCheckedChange={(checked) =>
                            handlePriorityChange(priority, checked as boolean)
                          }
                        />
                        <Label
                          htmlFor={`priority-${priority}`}
                          className="text-sm"
                        >
                          {priority}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleExport}
          disabled={isExporting}
        >
          <DownloadIcon className="mr-2 h-4 w-4" />
          {isExporting ? "Exporting..." : "Export"}
        </Button>
      </div>

      <Tabs
        defaultValue="overview"
        className="space-y-4"
      >
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="tickets">Tickets</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="sla">SLA Compliance</TabsTrigger>
        </TabsList>

        <TabsContent
          value="overview"
          className="space-y-4"
        >
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Average Resolution Time</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{filteredMetrics.avgResolutionTime} hours</div>
                <p className="text-xs text-muted-foreground">
                  <span className="text-green-500">-12%</span> from last month
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">First Response Time</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {filteredMetrics.firstResponseTime} minutes
                </div>
                <p className="text-xs text-muted-foreground">
                  <span className="text-green-500">-5%</span> from last month
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">SLA Compliance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{filteredMetrics.slaCompliance}%</div>
                <p className="text-xs text-muted-foreground">
                  <span className="text-green-500">+2.1%</span> from last month
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Customer Satisfaction</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{filteredMetrics.customerSatisfaction}/5</div>
                <p className="text-xs text-muted-foreground">
                  <span className="text-green-500">+0.2</span> from last month
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Card className="col-span-1">
              <CardHeader>
                <CardTitle>Ticket Volume</CardTitle>
                <CardDescription>Number of tickets over time</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {ticketVolumeData.map((item, index) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-8 text-sm font-medium">{item.name}</div>
                        <Progress
                          value={(item.value / 50) * 100}
                          className="w-32"
                        />
                      </div>
                      <div className="text-sm font-medium">{item.value}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            <Card className="col-span-1">
              <CardHeader>
                <CardTitle>Response Time</CardTitle>
                <CardDescription>Average response time in minutes</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {responseTimeData.map((item, index) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-8 text-sm font-medium">{item.name}</div>
                        <Progress
                          value={(item.value / 50) * 100}
                          className="w-32"
                        />
                      </div>
                      <div className="text-sm font-medium">{item.value}m</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent
          value="tickets"
          className="space-y-4"
        >
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Ticket Distribution by Category</CardTitle>
                <CardDescription>Breakdown of tickets by category</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {categoryDistributionData.map((item, index) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-20 text-sm font-medium">{item.name}</div>
                        <Progress
                          value={item.percentage}
                          className="w-32"
                        />
                      </div>
                      <div className="text-sm font-medium">
                        {item.value} ({item.percentage}%)
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Ticket Status Distribution</CardTitle>
                <CardDescription>Current ticket status breakdown</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge className="bg-blue-500">Open</Badge>
                    <span>Open Tickets</span>
                  </div>
                  <span className="font-medium">42 (28%)</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge className="bg-yellow-500">In Progress</Badge>
                    <span>In Progress</span>
                  </div>
                  <span className="font-medium">37 (25%)</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge className="bg-orange-500">Pending</Badge>
                    <span>Pending</span>
                  </div>
                  <span className="font-medium">18 (12%)</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge className="bg-green-500">Resolved</Badge>
                    <span>Resolved</span>
                  </div>
                  <span className="font-medium">53 (35%)</span>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Ticket Resolution Time by Category</CardTitle>
              <CardDescription>Average time to resolve tickets by category</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { name: "Hardware", value: 240 },
                  { name: "Software", value: 180 },
                  { name: "Network", value: 320 },
                  { name: "Security", value: 420 },
                  { name: "Other", value: 150 },
                ].map((item, index) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-20 text-sm font-medium">{item.name}</div>
                      <Progress
                        value={(item.value / 500) * 100}
                        className="w-40"
                      />
                    </div>
                    <div className="text-sm font-medium">{item.value}m</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent
          value="performance"
          className="space-y-4"
        >
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Agent Performance</CardTitle>
                <CardDescription>Tickets resolved per agent</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { name: "Alex", value: 42 },
                    { name: "Taylor", value: 38 },
                    { name: "Jordan", value: 45 },
                    { name: "Casey", value: 32 },
                    { name: "Riley", value: 28 },
                  ].map((item, index) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-16 text-sm font-medium">{item.name}</div>
                        <Progress
                          value={(item.value / 50) * 100}
                          className="w-32"
                        />
                      </div>
                      <div className="text-sm font-medium">{item.value}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Team Performance</CardTitle>
                <CardDescription>SLA compliance by team</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {slaComplianceData.map((item, index) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-20 text-sm font-medium">{item.name}</div>
                        <Progress
                          value={item.value}
                          className="w-32"
                        />
                      </div>
                      <div className="text-sm font-medium">{item.value}%</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Resolution Efficiency</CardTitle>
              <CardDescription>Average resolution time by agent (minutes)</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { name: "Alex", value: 210 },
                  { name: "Taylor", value: 185 },
                  { name: "Jordan", value: 240 },
                  { name: "Casey", value: 195 },
                  { name: "Riley", value: 225 },
                ].map((item, index) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-16 text-sm font-medium">{item.name}</div>
                      <Progress
                        value={(item.value / 300) * 100}
                        className="w-40"
                      />
                    </div>
                    <div className="text-sm font-medium">{item.value}m</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent
          value="sla"
          className="space-y-4"
        >
          <Card>
            <CardHeader>
              <CardTitle>SLA Compliance Over Time</CardTitle>
              <CardDescription>Percentage of tickets meeting SLA targets</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { name: "Jan", value: 92 },
                  { name: "Feb", value: 89 },
                  { name: "Mar", value: 91 },
                  { name: "Apr", value: 94 },
                  { name: "May", value: 93 },
                  { name: "Jun", value: 95 },
                  { name: "Jul", value: 94 },
                ].map((item, index) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 text-sm font-medium">{item.name}</div>
                      <Progress
                        value={item.value}
                        className="w-40"
                      />
                    </div>
                    <div className="text-sm font-medium">{item.value}%</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>SLA Breaches by Priority</CardTitle>
                <CardDescription>Number of SLA breaches by ticket priority</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { name: "Low", value: 3, max: 15 },
                    { name: "Medium", value: 7, max: 15 },
                    { name: "High", value: 12, max: 15 },
                    { name: "Critical", value: 5, max: 15 },
                  ].map((item, index) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-16 text-sm font-medium">{item.name}</div>
                        <Progress
                          value={(item.value / item.max) * 100}
                          className="w-32"
                        />
                      </div>
                      <div className="text-sm font-medium">{item.value}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>SLA Compliance by Category</CardTitle>
                <CardDescription>Percentage of tickets meeting SLA by category</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { name: "Hardware", value: 92 },
                    { name: "Software", value: 95 },
                    { name: "Network", value: 88 },
                    { name: "Security", value: 96 },
                    { name: "Other", value: 98 },
                  ].map((item, index) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-20 text-sm font-medium">{item.name}</div>
                        <Progress
                          value={item.value}
                          className="w-32"
                        />
                      </div>
                      <div className="text-sm font-medium">{item.value}%</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
