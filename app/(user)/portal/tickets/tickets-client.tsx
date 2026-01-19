"use client";

import type React from "react";
import { useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { Search, MoreHorizontal, Eye, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { closeTicket } from "@/app/actions/tickets/ticket";

import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/app/components/ui/table";
import { Badge } from "@/app/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/app/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/app/components/ui/dialog";
import { Textarea } from "@/app/components/ui/textarea";
import { Label } from "@/app/components/ui/label";
import { TicketStatus, TicketPriority } from "@/src/entities/enums";

interface TicketsClientProps {
  tickets: any[]; // TODO: Type this properly with TicketDTO
}

export function TicketsClient({ tickets }: TicketsClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [priorityFilter, setPriorityFilter] = useState<string>("All");
  const [closeDialogOpen, setCloseDialogOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<string | null>(null);
  const [closeReason, setCloseReason] = useState("");
  const [isClosing, setIsClosing] = useState(false);
  const router = useRouter();

  const filteredTickets = tickets.filter((ticket) => {
    const matchesSearch =
      searchQuery === "" ||
      ticket.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.id.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === "All" || ticket.status === statusFilter;
    const matchesPriority = priorityFilter === "All" || ticket.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  const handleCloseTicket = (ticketId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedTicket(ticketId);
    setCloseDialogOpen(true);
  };

  const confirmCloseTicket = async () => {
    if (!selectedTicket || !closeReason.trim()) return;

    setIsClosing(true);
    try {
      await closeTicket(selectedTicket, closeReason);

      // Close dialog and reset state
      setCloseDialogOpen(false);
      setSelectedTicket(null);
      setCloseReason("");

      // Refresh the page to show updated data
      router.refresh();
    } catch (error) {
      console.error("Error closing ticket:", error);
      alert("Failed to close ticket. Please try again.");
    } finally {
      setIsClosing(false);
    }
  };

  const handleViewTicket = (ticketId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    router.push(`/portal/tickets/${ticketId}`);
  };

  const canCloseTicket = (status: string) => {
    return TicketStatus.Resolved !== status;
  };

  return (
    <>
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row gap-3 justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search tickets..."
              className="pl-8 w-full"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Select
              value={statusFilter}
              onValueChange={setStatusFilter}
            >
              <SelectTrigger className="w-[130px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Statuses</SelectItem>
                <SelectItem value={TicketStatus.Open}>Open</SelectItem>
                <SelectItem value={TicketStatus.Escalated}>Escalated</SelectItem>
                <SelectItem value={TicketStatus.Resolved}>Resolved</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={priorityFilter}
              onValueChange={setPriorityFilter}
            >
              <SelectTrigger className="w-[130px]">
                <SelectValue placeholder="Priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Priorities</SelectItem>
                <SelectItem value={TicketPriority.Low}>Low</SelectItem>
                <SelectItem value={TicketPriority.Medium}>Medium</SelectItem>
                <SelectItem value={TicketPriority.High}>High</SelectItem>
                <SelectItem value={TicketPriority.Critical}>Critical</SelectItem>
              </SelectContent>
            </Select>

            <Button asChild>
              <Link href="/portal/submit">New Ticket</Link>
            </Button>
          </div>
        </div>

        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[100px]">Ticket ID</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead className="w-[100px]">Priority</TableHead>
                <TableHead className="w-[120px]">Status</TableHead>
                <TableHead className="w-[120px]">Created</TableHead>
                <TableHead className="w-[80px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTickets.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="h-24 text-center"
                  >
                    No tickets found.
                  </TableCell>
                </TableRow>
              ) : (
                filteredTickets.map((ticket) => (
                  <TableRow
                    key={ticket.id}
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => router.push(`/portal/tickets/${ticket.id}`)}
                  >
                    <TableCell className="font-medium">{ticket.id}</TableCell>
                    <TableCell>
                      <div className="font-medium">{ticket.subject}</div>
                      <div className="text-sm text-muted-foreground">
                        {ticket.description?.slice(0, 60)}...
                      </div>
                    </TableCell>
                    <TableCell>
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
                    </TableCell>
                    <TableCell>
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
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {format(new Date(ticket.createdAt), "MMM d, yyyy")}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">Open menu</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={(e) => handleViewTicket(ticket.id, e)}>
                            <Eye className="mr-2 h-4 w-4" />
                            View Ticket
                          </DropdownMenuItem>
                          {canCloseTicket(ticket.status) && (
                            <DropdownMenuItem
                              onClick={(e) => handleCloseTicket(ticket.id, e)}
                              className="text-red-600 focus:text-red-600"
                            >
                              <X className="mr-2 h-4 w-4" />
                              Close Ticket
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Close Ticket Confirmation Dialog */}
      <Dialog
        open={closeDialogOpen}
        onOpenChange={setCloseDialogOpen}
      >
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Close Ticket</DialogTitle>
            <DialogDescription>
              Are you sure you want to close ticket {selectedTicket}? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="reason">Reason for closing (required)</Label>
              <Textarea
                id="reason"
                placeholder="Please provide a reason for closing this ticket..."
                value={closeReason}
                onChange={(e) => setCloseReason(e.target.value)}
                className="min-h-[100px]"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setCloseDialogOpen(false);
                setSelectedTicket(null);
                setCloseReason("");
              }}
              disabled={isClosing}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={confirmCloseTicket}
              disabled={!closeReason.trim() || isClosing}
            >
              {isClosing ? "Closing..." : "Close Ticket"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
