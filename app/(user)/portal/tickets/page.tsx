import Link from "next/link";
import { Button } from "@/app/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/app/components/ui/card";
import { getUserTickets } from "@/app/actions/tickets/ticket";
import { TicketsClient } from "./tickets-client";

export const dynamic = "force-dynamic";

export default async function CustomerTicketsPage() {
  const userTickets = await getUserTickets().catch(() => []);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">My Tickets</h1>
        <p className="text-muted-foreground">View and track all your support requests.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Support Tickets</CardTitle>
          <CardDescription>All your submitted tickets and their current status</CardDescription>
        </CardHeader>
        <CardContent>
          {userTickets.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">No tickets found.</p>
              <Button asChild>
                <Link href="/portal/submit">Submit Your First Ticket</Link>
              </Button>
            </div>
          ) : (
            <TicketsClient tickets={userTickets} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
