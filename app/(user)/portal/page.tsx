import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { Badge } from "@/app/components/ui/badge";
import { Clock, HelpCircle, MessageSquare, Plus, TicketIcon } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { getUserTickets } from "@/app/actions/tickets/ticket";
import { getArticleCount } from "@/app/actions/knowledge-base/articles";
import { TicketPriority, TicketStatus } from "@/src/entities/enums";

export const dynamic = "force-dynamic";

export default async function CustomerPortalPage() {
  const [userTickets, articleCount] = await Promise.all([
    getUserTickets().catch(() => []),
    getArticleCount().catch(() => 0),
  ]);

  // Calculate ticket statistics
  const openTickets = userTickets.filter((ticket) => ticket.status !== TicketStatus.Resolved);
  const recentTickets = userTickets
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 3);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Welcome to Support Portal</h1>
        <p className="text-muted-foreground">
          Track your support tickets and get help when you need it.
        </p>
      </div>

      {/* Quick Stats */}
      <div className="hidden md:grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="flex flex-col items-center justify-between">
          <CardHeader className="pb-1">
            <div className="flex justify-between items-center gap-4">
              <CardTitle className="text-sm font-medium ml-8">Open Tickets</CardTitle>
              <TicketIcon className="h-4 w-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent className="flex flex-col items-center">
            <div className="text-2xl font-bold">{openTickets.length}</div>
            <p className="text-xs text-muted-foreground">Active requests</p>
          </CardContent>
        </Card>
        <Card className="flex flex-col items-center justify-between">
          <CardHeader className="pb-1">
            <div className="flex justify-between items-center gap-4">
              <CardTitle className="text-sm font-medium ml-8">Total Tickets</CardTitle>
              <MessageSquare className="h-4 w-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent className="flex flex-col items-center">
            <div className="text-2xl font-bold">{userTickets.length}</div>
            <p className="text-xs text-muted-foreground">All requests</p>
          </CardContent>
        </Card>
        <Card className="flex flex-col items-center justify-between">
          <CardHeader className="pb-1">
            <div className="flex justify-between items-center gap-4">
              <CardTitle className="text-sm font-medium ml-8">Pending Tickets</CardTitle>
              <Clock className="h-4 w-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent className="flex flex-col items-center">
            <div className="text-2xl font-bold">{openTickets.length}</div>
            <p className="text-xs text-muted-foreground">Awaiting response</p>
          </CardContent>
        </Card>
        <Card className="flex flex-col items-center justify-between">
          <CardHeader className="pb-1">
            <div className="flex justify-between items-center gap-4">
              <CardTitle className="text-sm font-medium ml-8">Knowledge Base</CardTitle>
              <HelpCircle className="h-4 w-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent className="flex flex-col items-center">
            <div className="text-2xl font-bold">{articleCount}</div>
            <p className="text-xs text-muted-foreground">Self-help articles</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Common tasks and helpful resources</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <div className="flex border p-4 rounded-lg">
              <Button
                variant="outline"
                asChild
                className="h-auto p-4 flex flex-col items-center gap-2 w-full text-primary"
              >
                <Link href="/portal/submit">
                  <Plus className="h-5 w-5 text-primary" />
                  <div className="text-center">
                    <div className="font-medium">Submit New Ticket</div>
                    <div className="text-xs opacity-80 text-muted-foreground">
                      Get help with a new issue
                    </div>
                  </div>
                </Link>
              </Button>
            </div>
            <div className="flex border p-4 rounded-lg">
              <Button
                variant="outline"
                size="sm"
                asChild
                className="h-auto p-4 flex flex-col items-center gap-2 w-full text-primary"
              >
                <Link href="/portal/tickets">
                  <TicketIcon className="h-5 w-5 text-primary" />
                  <div className="text-center">
                    <div className="font-medium">View All Tickets</div>
                    <div className="text-xs opacity-80 text-muted-foreground">
                      Check status of your requests
                    </div>
                  </div>
                </Link>
              </Button>
            </div>
            <div className="flex border p-4 rounded-lg">
              <Button
                variant="outline"
                asChild
                className="h-auto p-4 flex flex-col items-center gap-2 w-full text-primary"
              >
                <Link href="/portal/help">
                  <MessageSquare className="h-5 w-5 text-primary" />
                  <div className="text-center">
                    <div className="font-medium">Browse Help Center</div>
                    <div className="text-xs opacity-80 text-muted-foreground">
                      Find answers to common questions
                    </div>
                  </div>
                </Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Tickets */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Tickets</CardTitle>
            <CardDescription>Your latest support requests</CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            asChild
          >
            <Link href="/portal/tickets">View All</Link>
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentTickets.length > 0 ? (
              recentTickets.map((ticket) => (
                <div
                  key={ticket.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/portal/tickets/${ticket.id}`}
                        className="font-medium hover:underline"
                      >
                        {ticket.subject}
                      </Link>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>{ticket.id}</span>
                      <span>•</span>
                      <span>{format(new Date(ticket.createdAt), "MMM d, yyyy")}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="outline"
                      className={
                        ticket.priority === TicketPriority.Low
                          ? "bg-blue-50 text-blue-600 border-blue-200"
                          : ticket.priority === TicketPriority.Medium
                          ? "bg-yellow-50 text-yellow-600 border-yellow-200"
                          : ticket.priority === TicketPriority.High
                          ? "bg-orange-50 text-orange-600 border-orange-200"
                          : "bg-red-50 text-red-600 border-red-200"
                      }
                    >
                      {ticket.priority}
                    </Badge>
                    <Badge
                      variant="outline"
                      className={
                        ticket.status === TicketStatus.Open
                          ? "bg-blue-50 text-blue-600 border-blue-200"
                          : ticket.status === TicketStatus.Escalated
                          ? "bg-yellow-50 text-yellow-600 border-yellow-200"
                          : "bg-green-50 text-green-600 border-green-200"
                      }
                    >
                      {ticket.status}
                    </Badge>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <p>No tickets found.</p>
                <p className="text-sm">
                  <Link
                    href="/portal/submit"
                    className="text-primary hover:underline"
                  >
                    Submit your first ticket
                  </Link>{" "}
                  to get started.
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
