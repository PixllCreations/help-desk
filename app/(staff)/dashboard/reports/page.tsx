import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/app/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/app/components/ui/tabs";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/components/ui/select";
import { Checkbox } from "@/app/components/ui/checkbox";
import { Badge } from "@/app/components/ui/badge";
import {
  CalendarIcon,
  FileTextIcon,
  BarChart3Icon,
  PieChartIcon,
  LineChartIcon,
  ClockIcon,
  UsersIcon,
  AlertCircleIcon,
  CheckIcon,
  PlusIcon,
} from "lucide-react";

export default function ReportsPage() {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Reports</h1>
        <p className="text-muted-foreground">Generate and schedule helpdesk performance reports.</p>
      </div>

      <Tabs
        defaultValue="templates"
        className="space-y-4"
      >
        <TabsList>
          <TabsTrigger value="templates">Report Templates</TabsTrigger>
          <TabsTrigger value="custom">Custom Reports</TabsTrigger>
          <TabsTrigger value="scheduled">Scheduled Reports</TabsTrigger>
        </TabsList>

        <TabsContent
          value="templates"
          className="space-y-4"
        >
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {/* Performance Summary Report */}
            <Card className="flex flex-col">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <BarChart3Icon className="h-5 w-5 text-muted-foreground" />
                  <Badge variant="outline">Popular</Badge>
                </div>
                <CardTitle className="mt-4">Performance Summary</CardTitle>
                <CardDescription>
                  Overview of key performance metrics, response times, and resolution rates.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-grow">
                <div className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-center">
                    <CheckIcon className="mr-2 h-4 w-4 text-green-500" />
                    <span>Ticket volume trends</span>
                  </div>
                  <div className="flex items-center">
                    <CheckIcon className="mr-2 h-4 w-4 text-green-500" />
                    <span>Response time analysis</span>
                  </div>
                  <div className="flex items-center">
                    <CheckIcon className="mr-2 h-4 w-4 text-green-500" />
                    <span>SLA compliance rates</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button className="w-full">Generate Report</Button>
              </CardFooter>
            </Card>

            {/* Team Performance Report */}
            <Card className="flex flex-col">
              <CardHeader>
                <UsersIcon className="h-5 w-5 text-muted-foreground" />
                <CardTitle className="mt-4">Team Performance</CardTitle>
                <CardDescription>
                  Detailed analysis of team and individual agent performance metrics.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-grow">
                <div className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-center">
                    <CheckIcon className="mr-2 h-4 w-4 text-green-500" />
                    <span>Agent resolution rates</span>
                  </div>
                  <div className="flex items-center">
                    <CheckIcon className="mr-2 h-4 w-4 text-green-500" />
                    <span>Team workload distribution</span>
                  </div>
                  <div className="flex items-center">
                    <CheckIcon className="mr-2 h-4 w-4 text-green-500" />
                    <span>Customer satisfaction scores</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button className="w-full">Generate Report</Button>
              </CardFooter>
            </Card>

            {/* SLA Compliance Report */}
            <Card className="flex flex-col">
              <CardHeader>
                <AlertCircleIcon className="h-5 w-5 text-muted-foreground" />
                <CardTitle className="mt-4">SLA Compliance</CardTitle>
                <CardDescription>
                  Analysis of SLA compliance rates, breaches, and trends over time.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-grow">
                <div className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-center">
                    <CheckIcon className="mr-2 h-4 w-4 text-green-500" />
                    <span>SLA breach analysis</span>
                  </div>
                  <div className="flex items-center">
                    <CheckIcon className="mr-2 h-4 w-4 text-green-500" />
                    <span>Response time compliance</span>
                  </div>
                  <div className="flex items-center">
                    <CheckIcon className="mr-2 h-4 w-4 text-green-500" />
                    <span>Resolution time compliance</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button className="w-full">Generate Report</Button>
              </CardFooter>
            </Card>

            {/* Ticket Category Analysis */}
            <Card className="flex flex-col">
              <CardHeader>
                <PieChartIcon className="h-5 w-5 text-muted-foreground" />
                <CardTitle className="mt-4">Ticket Category Analysis</CardTitle>
                <CardDescription>
                  Breakdown of tickets by category, priority, and resolution metrics.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-grow">
                <div className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-center">
                    <CheckIcon className="mr-2 h-4 w-4 text-green-500" />
                    <span>Category distribution</span>
                  </div>
                  <div className="flex items-center">
                    <CheckIcon className="mr-2 h-4 w-4 text-green-500" />
                    <span>Priority distribution</span>
                  </div>
                  <div className="flex items-center">
                    <CheckIcon className="mr-2 h-4 w-4 text-green-500" />
                    <span>Resolution time by category</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button className="w-full">Generate Report</Button>
              </CardFooter>
            </Card>

            {/* Trend Analysis */}
            <Card className="flex flex-col">
              <CardHeader>
                <LineChartIcon className="h-5 w-5 text-muted-foreground" />
                <CardTitle className="mt-4">Trend Analysis</CardTitle>
                <CardDescription>
                  Long-term trends in ticket volume, resolution times, and customer satisfaction.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-grow">
                <div className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-center">
                    <CheckIcon className="mr-2 h-4 w-4 text-green-500" />
                    <span>Monthly ticket trends</span>
                  </div>
                  <div className="flex items-center">
                    <CheckIcon className="mr-2 h-4 w-4 text-green-500" />
                    <span>Seasonal pattern analysis</span>
                  </div>
                  <div className="flex items-center">
                    <CheckIcon className="mr-2 h-4 w-4 text-green-500" />
                    <span>Year-over-year comparison</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button className="w-full">Generate Report</Button>
              </CardFooter>
            </Card>

            {/* Operational Hours Analysis */}
            <Card className="flex flex-col">
              <CardHeader>
                <ClockIcon className="h-5 w-5 text-muted-foreground" />
                <CardTitle className="mt-4">Operational Hours Analysis</CardTitle>
                <CardDescription>
                  Analysis of ticket activity by time of day, day of week, and business hours.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-grow">
                <div className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-center">
                    <CheckIcon className="mr-2 h-4 w-4 text-green-500" />
                    <span>Peak hours analysis</span>
                  </div>
                  <div className="flex items-center">
                    <CheckIcon className="mr-2 h-4 w-4 text-green-500" />
                    <span>After-hours ticket volume</span>
                  </div>
                  <div className="flex items-center">
                    <CheckIcon className="mr-2 h-4 w-4 text-green-500" />
                    <span>Day of week patterns</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button className="w-full">Generate Report</Button>
              </CardFooter>
            </Card>
          </div>
        </TabsContent>

        <TabsContent
          value="custom"
          className="space-y-4"
        >
          <Card>
            <CardHeader>
              <CardTitle>Custom Report Builder</CardTitle>
              <CardDescription>
                Select metrics, filters, and visualization options to create a custom report.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="report-name">Report Name</Label>
                  <Input
                    id="report-name"
                    placeholder="Enter report name"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Date Range</Label>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      <span>Start date</span>
                    </Button>
                    <span>to</span>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      <span>End date</span>
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Metrics</Label>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <div className="flex items-center space-x-2">
                      <Checkbox id="metrics-volume" />
                      <label
                        htmlFor="metrics-volume"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        Ticket Volume
                      </label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox id="metrics-response" />
                      <label
                        htmlFor="metrics-response"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        Response Time
                      </label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox id="metrics-resolution" />
                      <label
                        htmlFor="metrics-resolution"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        Resolution Time
                      </label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox id="metrics-sla" />
                      <label
                        htmlFor="metrics-sla"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        SLA Compliance
                      </label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox id="metrics-satisfaction" />
                      <label
                        htmlFor="metrics-satisfaction"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        Customer Satisfaction
                      </label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox id="metrics-agent" />
                      <label
                        htmlFor="metrics-agent"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        Agent Performance
                      </label>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Filters</Label>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="filter-category">Category</Label>
                      <Select>
                        <SelectTrigger id="filter-category">
                          <SelectValue placeholder="All Categories" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Categories</SelectItem>
                          <SelectItem value="hardware">Hardware</SelectItem>
                          <SelectItem value="software">Software</SelectItem>
                          <SelectItem value="network">Network</SelectItem>
                          <SelectItem value="security">Security</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="filter-priority">Priority</Label>
                      <Select>
                        <SelectTrigger id="filter-priority">
                          <SelectValue placeholder="All Priorities" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Priorities</SelectItem>
                          <SelectItem value="low">Low</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                          <SelectItem value="critical">Critical</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="filter-status">Status</Label>
                      <Select>
                        <SelectTrigger id="filter-status">
                          <SelectValue placeholder="All Statuses" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Statuses</SelectItem>
                          <SelectItem value="open">Open</SelectItem>
                          <SelectItem value="in-progress">In Progress</SelectItem>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="resolved">Resolved</SelectItem>
                          <SelectItem value="closed">Closed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="filter-team">Team</Label>
                      <Select>
                        <SelectTrigger id="filter-team">
                          <SelectValue placeholder="All Teams" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Teams</SelectItem>
                          <SelectItem value="it-support">IT Support</SelectItem>
                          <SelectItem value="network">Network</SelectItem>
                          <SelectItem value="security">Security</SelectItem>
                          <SelectItem value="hardware">Hardware</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Visualization</Label>
                  <div className="grid gap-2 sm:grid-cols-3">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="viz-table"
                        defaultChecked
                      />
                      <label
                        htmlFor="viz-table"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        Data Table
                      </label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox id="viz-bar" />
                      <label
                        htmlFor="viz-bar"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        Bar Chart
                      </label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox id="viz-line" />
                      <label
                        htmlFor="viz-line"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        Line Chart
                      </label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox id="viz-pie" />
                      <label
                        htmlFor="viz-pie"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        Pie Chart
                      </label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox id="viz-summary" />
                      <label
                        htmlFor="viz-summary"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        Summary Cards
                      </label>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Export Format</Label>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex items-center gap-1"
                    >
                      <FileTextIcon className="h-4 w-4" />
                      PDF
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex items-center gap-1"
                    >
                      <FileTextIcon className="h-4 w-4" />
                      Excel
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex items-center gap-1"
                    >
                      <FileTextIcon className="h-4 w-4" />
                      CSV
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button variant="outline">Preview Report</Button>
              <Button>Generate Report</Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent
          value="scheduled"
          className="space-y-4"
        >
          <Card>
            <CardHeader>
              <CardTitle>Scheduled Reports</CardTitle>
              <CardDescription>
                Configure reports to be automatically generated and delivered on a schedule.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="rounded-md border">
                  <div className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium">Weekly Performance Summary</h3>
                        <p className="text-sm text-muted-foreground">
                          Sent every Monday at 8:00 AM
                        </p>
                      </div>
                      <Badge>Active</Badge>
                    </div>
                    <div className="mt-2 flex items-center text-sm text-muted-foreground">
                      <UsersIcon className="mr-1 h-4 w-4" />
                      <span>Recipients: Support Team, Management</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-t bg-muted/50 p-4">
                    <div className="text-sm text-muted-foreground">Last sent: Jun 3, 2025</div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                      >
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                      >
                        Pause
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="rounded-md border">
                  <div className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium">Monthly SLA Compliance Report</h3>
                        <p className="text-sm text-muted-foreground">
                          Sent on the 1st of each month
                        </p>
                      </div>
                      <Badge>Active</Badge>
                    </div>
                    <div className="mt-2 flex items-center text-sm text-muted-foreground">
                      <UsersIcon className="mr-1 h-4 w-4" />
                      <span>Recipients: Management, Department Heads</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-t bg-muted/50 p-4">
                    <div className="text-sm text-muted-foreground">Last sent: Jun 1, 2025</div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                      >
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                      >
                        Pause
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="rounded-md border">
                  <div className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium">Daily Ticket Summary</h3>
                        <p className="text-sm text-muted-foreground">Sent daily at 5:00 PM</p>
                      </div>
                      <Badge variant="outline">Paused</Badge>
                    </div>
                    <div className="mt-2 flex items-center text-sm text-muted-foreground">
                      <UsersIcon className="mr-1 h-4 w-4" />
                      <span>Recipients: Support Team</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-t bg-muted/50 p-4">
                    <div className="text-sm text-muted-foreground">Last sent: May 31, 2025</div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                      >
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                      >
                        Resume
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button className="w-full">
                <PlusIcon className="mr-2 h-4 w-4" />
                Schedule New Report
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
