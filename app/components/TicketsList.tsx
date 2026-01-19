"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { AlertTriangle, ArrowUpDown, Clock, Search } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/app/components/ui/card";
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
import { TicketStatus, TicketPriority, TicketCategory } from "@/src/entities/enums";
import { updateTicket } from "@/app/actions/tickets/ticket";
import { searchTicketsAction } from "@/app/actions/tickets/search-tickets";
import { TicketDTO, UpdateTicketDTO } from "@/src/interface-adapters/dtos/ticket.dto";

type SortField = "subject" | "createdAt" | "updatedAt" | "priority" | "status";
type SortDirection = "asc" | "desc";

export function TicketsList() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<TicketStatus | "All">("All");
  const [priorityFilter, setPriorityFilter] = useState<TicketPriority | "All">("All");
  const [categoryFilter, setCategoryFilter] = useState<TicketCategory | "All">("All");
  const [sortField, setSortField] = useState<SortField>("createdAt");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [tickets, setTickets] = useState<TicketDTO[]>([]);
  const [loadingStates, setLoadingStates] = useState<Record<string, boolean>>({});
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);

  const fetchTickets = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await searchTicketsAction({
        query: searchQuery,
        status: statusFilter,
        priority: priorityFilter,
        category: categoryFilter,
        sort: sortField,
        order: sortDirection,
        limit: 50,
        offset: 0,
      });

      if (!result.success) {
        throw new Error(result.error || "Failed to fetch tickets");
      }

      setTickets(result.data);
    } catch (error) {
      console.error(`Failed to fetch tickets: ${error}`);
      setErrorMessage("Failed to fetch tickets. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [sortField, sortDirection, searchQuery, statusFilter, priorityFilter, categoryFilter]);

  useEffect(() => {
    fetchTickets().catch(console.error);
  }, [fetchTickets]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const updateTicketField = async (ticketId: string, field: string, value: string) => {
    setLoadingStates((prev) => ({ ...prev, [`${ticketId}-${field}`]: true }));

    try {
      const updates: UpdateTicketDTO = {
        id: ticketId,
      };
      switch (field) {
        case "status":
          updates.status = value as TicketStatus;
          break;
        case "priority":
          updates.priority = value as TicketPriority;
          break;
        case "category":
          updates.categoryId = value;
          break;
        default:
          throw new Error(`Invalid field: ${field}`);
      }

      const result = await updateTicket(updates);
      if (!result) {
        throw new Error("Failed to update ticket");
      }
      setTickets((prev) => prev.map((ticket) => (ticket.id === ticketId ? result : ticket)));

      setSuccessMessage(`Ticket ${ticketId} ${field} updated successfully!`);
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (error) {
      console.error("Failed to update ticket:", error);
      setErrorMessage(`Failed to update ticket ${ticketId}. Please try again.`);
      setTimeout(() => setErrorMessage(""), 3000);
    } finally {
      setLoadingStates((prev) => ({ ...prev, [`${ticketId}-${field}`]: false }));
    }
  };

  const getBadgeVariant = (status: TicketStatus) => {
    switch (status) {
      case TicketStatus.Open:
        return "destructive";
      case TicketStatus.Escalated:
        return "secondary";
      case TicketStatus.Resolved:
        return "outline";
      default:
        return "default";
    }
  };

  const getPriorityColor = (priority: TicketPriority) => {
    switch (priority) {
      case TicketPriority.Critical:
        return "text-red-600";
      case TicketPriority.High:
        return "text-orange-600";
      case TicketPriority.Medium:
        return "text-yellow-600";
      case TicketPriority.Low:
        return "text-green-600";
      default:
        return "text-gray-600";
    }
  };

  return (
    <>
      {successMessage && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-md flex items-center gap-2">
          <div className="w-4 h-4 rounded-full bg-green-500 flex items-center justify-center">
            <div className="w-2 h-2 bg-white rounded-full"></div>
          </div>
          {successMessage}
        </div>
      )}

      {errorMessage && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-md flex items-center gap-2">
          <AlertTriangle className="h-4 w-4" />
          {errorMessage}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>All Tickets</CardTitle>
          <CardDescription>View and manage all support tickets</CardDescription>
        </CardHeader>
        <CardContent>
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
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      fetchTickets();
                    }
                  }}
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <Select
                  value={statusFilter}
                  onValueChange={(value: TicketStatus | "All") => {
                    setStatusFilter(value);
                    fetchTickets();
                  }}
                >
                  <SelectTrigger className="w-[130px]">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="All">All Statuses</SelectItem>
                    {Object.values(TicketStatus).map((status) => (
                      <SelectItem
                        key={status}
                        value={status}
                      >
                        {status}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={priorityFilter}
                  onValueChange={(value: TicketPriority | "All") => {
                    setPriorityFilter(value);
                    fetchTickets();
                  }}
                >
                  <SelectTrigger className="w-[130px]">
                    <SelectValue placeholder="Priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="All">All Priorities</SelectItem>
                    {Object.values(TicketPriority).map((priority) => (
                      <SelectItem
                        key={priority}
                        value={priority}
                      >
                        {priority}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={categoryFilter}
                  onValueChange={(value: TicketCategory | "All") => {
                    setCategoryFilter(value);
                    fetchTickets();
                  }}
                >
                  <SelectTrigger className="w-[130px]">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="All">All Categories</SelectItem>
                    {Object.values(TicketCategory).map((category) => (
                      <SelectItem
                        key={category}
                        value={category}
                      >
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Mobile view - Cards */}
            <div className="md:hidden space-y-4">
              {isLoading ? (
                <Card>
                  <CardContent className="flex items-center justify-center py-8">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 animate-spin" />
                      Loading tickets...
                    </div>
                  </CardContent>
                </Card>
              ) : tickets.length === 0 ? (
                <Card>
                  <CardContent className="text-center py-8 text-muted-foreground">
                    No tickets found matching your criteria.
                  </CardContent>
                </Card>
              ) : (
                tickets.map((ticket) => (
                  <Card key={ticket.id}>
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <Link
                          href={`/dashboard/tickets/${ticket.id}`}
                          className="text-blue-600 hover:underline font-medium"
                        >
                          #{ticket.id}
                        </Link>
                        <Badge variant={getBadgeVariant(ticket.status)}>{ticket.status}</Badge>
                      </div>
                      <h3 className="font-medium mb-2 line-clamp-2">{ticket.subject}</h3>
                      <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
                        <span className={`font-medium ${getPriorityColor(ticket.priority)}`}>
                          {ticket.priority}
                        </span>
                        <span>•</span>
                        <span>{ticket.categoryId || "Uncategorized"}</span>
                        <span>•</span>
                        <span>{format(new Date(ticket.createdAt), "MMM dd")}</span>
                      </div>
                      {ticket.assignedToId && (
                        <div className="mt-2 text-sm text-muted-foreground">
                          Assigned to: {ticket.assignedToId}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))
              )}
            </div>

            {/* Desktop view - Table */}
            <div className="hidden md:block rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[100px]">ID</TableHead>
                    <TableHead>
                      <Button
                        variant="ghost"
                        className="p-0 h-auto font-medium hover:bg-transparent"
                        onClick={() => handleSort("subject")}
                      >
                        Subject
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                    </TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Assigned To</TableHead>
                    <TableHead>
                      <Button
                        variant="ghost"
                        className="p-0 h-auto font-medium hover:bg-transparent"
                        onClick={() => handleSort("createdAt")}
                      >
                        Created
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                    </TableHead>
                    <TableHead>
                      <Button
                        variant="ghost"
                        className="p-0 h-auto font-medium hover:bg-transparent"
                        onClick={() => handleSort("updatedAt")}
                      >
                        Updated
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell
                        colSpan={8}
                        className="text-center py-8"
                      >
                        <div className="flex items-center justify-center gap-2">
                          <Clock className="h-4 w-4 animate-spin" />
                          Loading tickets...
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : tickets.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={8}
                        className="text-center py-8 text-muted-foreground"
                      >
                        No tickets found matching your criteria.
                      </TableCell>
                    </TableRow>
                  ) : (
                    tickets.map((ticket) => (
                      <TableRow key={ticket.id}>
                        <TableCell className="font-medium">
                          <Link
                            href={`/dashboard/tickets/${ticket.id}`}
                            className="text-blue-600 hover:underline"
                          >
                            {ticket.id}
                          </Link>
                        </TableCell>
                        <TableCell className="max-w-xs">
                          <div className="truncate">{ticket.subject}</div>
                        </TableCell>
                        <TableCell>
                          <div className={`font-medium ${getPriorityColor(ticket.priority)}`}>
                            {ticket.priority}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={getBadgeVariant(ticket.status)}>{ticket.status}</Badge>
                        </TableCell>
                        <TableCell>{ticket.categoryId || "Uncategorized"}</TableCell>
                        <TableCell>{ticket.assignedToId || "Unassigned"}</TableCell>
                        <TableCell>{format(new Date(ticket.createdAt), "MMM dd, yyyy")}</TableCell>
                        <TableCell>{format(new Date(ticket.updatedAt), "MMM dd, yyyy")}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
