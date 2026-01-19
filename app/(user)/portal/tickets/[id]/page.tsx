import { format } from "date-fns";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/app/components/ui/card";
import Link from "next/link";
import { getTicket } from "@/app/actions/tickets/ticket";
import { getTicketMessages } from "@/app/actions/tickets/messages";
import { TicketStatus, TicketPriority } from "@/src/entities/enums";
import { TicketDetailClient } from "./ticket-detail-client";

export const dynamic = "force-dynamic";

interface TicketDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function CustomerTicketDetailPage({ params }: TicketDetailPageProps) {
  const { id: ticketId } = await params;

  // Fetch ticket and messages data
  const [ticket, messages] = await Promise.all([
    getTicket(ticketId).catch(() => null),
    getTicketMessages(ticketId).catch(() => []),
  ]);

  if (!ticket) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh]">
        <h1 className="text-2xl font-bold">Ticket not found</h1>
        <p className="text-muted-foreground">The ticket you're looking for doesn't exist.</p>
        <Button
          asChild
          className="mt-4"
        >
          <Link href="/portal/tickets">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to tickets
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            asChild
          >
            <Link href="/portal/tickets">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold">{ticket.subject}</h1>
            <p className="text-sm text-muted-foreground">Ticket #{ticket.id}</p>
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
                ? "bg-orange-50 text-orange-600 border-orange-200"
                : "bg-green-50 text-green-600 border-green-200"
            }
          >
            {ticket.status}
          </Badge>
        </div>
      </div>

      {/* Ticket Details */}
      <Card>
        <CardHeader>
          <CardTitle>Ticket Details</CardTitle>
          <CardDescription>Information about this support request</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Created</p>
              <p className="text-sm">{format(new Date(ticket.createdAt), "PPpp")}</p>
            </div>
            f
            <div>
              <p className="text-sm font-medium text-muted-foreground">Last Updated</p>
              <p className="text-sm">{format(new Date(ticket.updatedAt), "PPpp")}</p>
            </div>
            <div className="md:col-span-2">
              <p className="text-sm font-medium text-muted-foreground mb-2">Description</p>
              <p className="text-sm bg-muted p-3 rounded-md">{ticket.description}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Pass ticket and messages to client component for interactive features */}
      <TicketDetailClient
        ticket={ticket}
        messages={messages}
      />
    </div>
  );
}
