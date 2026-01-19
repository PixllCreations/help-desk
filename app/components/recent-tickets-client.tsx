"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Button } from "@/app/components/ui/button";
import { Badge } from "@/app/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/app/components/ui/dialog";
import { Label } from "@/app/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/app/components/ui/dropdown-menu";
import { Eye, MoreHorizontal, Loader2, Check, AlertTriangle, X } from "lucide-react";
import Link from "next/link";
import { Textarea } from "@/app/components/ui/textarea";
import { TicketCategory, TicketPriority, TicketStatus } from "@/src/entities/enums";
import { updateTicket } from "@/app/actions/tickets/ticket";
import { getRecentTicketsAction } from "@/app/actions/tickets/get-recent-tickets";
import { TicketDTO, UpdateTicketDTO } from "@/src/interface-adapters/dtos/ticket.dto";
import { getUsersFromTeamId } from "@/app/actions/teams/get-team-members";
import { User } from "@/src/entities/schemas";

const categories = Object.values(TicketCategory);
const priorities = Object.values(TicketPriority);
const statuses = Object.values(TicketStatus);

export function RecentTicketsClient() {
  const router = useRouter();
  const [tickets, setTickets] = useState<TicketDTO[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<string | null>(null);
  const [teamMembers, setTeamMembers] = useState<User[]>([]);
  const [dialogOpen, setDialogOpen] = useState<{
    category: boolean;
    priority: boolean;
    status: boolean;
    assign: boolean;
    close: boolean;
  }>({
    category: false,
    priority: false,
    status: false,
    assign: false,
    close: false,
  });

  const [formState, setFormState] = useState({
    categoryId: "",
    priority: TicketPriority.Medium,
    status: TicketStatus.Open,
    assignedToId: "",
    closeReason: "",
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        const result = await getRecentTicketsAction();
        if (result) {
          // Parse through schema to ensure type safety
          const validatedTickets = result.data;
          setTickets(validatedTickets);
        }
      } catch (err) {
        console.error(`Failed to fetch tickets: ${err}`);
        setError("Failed to fetch tickets");
      }
    };

    fetchTickets();
  }, []);

  const handleTicketClick = (ticketId: string) => {
    router.push(`/dashboard/tickets/${ticketId}`);
  };

  const handleAction = async (action: string, updates: Partial<UpdateTicketDTO>) => {
    if (!selectedTicket) return;

    setIsLoading(true);
    setError(null);

    try {
      const result = await updateTicket({ id: selectedTicket, ...updates });
      if (result) {
        // Parse through schema to ensure type safety
        const validatedTicket = result;

        setTickets((prev) =>
          prev.map((ticket) => (ticket.id === selectedTicket ? validatedTicket : ticket)),
        );
      }

      setSuccess(`Ticket ${selectedTicket} ${action} successfully`);
      closeAllDialogs();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const closeAllDialogs = () => {
    setDialogOpen({
      category: false,
      priority: false,
      status: false,
      assign: false,
      close: false,
    });

    // Reset form state
    setFormState({
      categoryId: "",
      priority: TicketPriority.Medium,
      status: TicketStatus.Open,
      assignedToId: "",
      closeReason: "",
    });
  };

  const getStatusColor = (status: TicketStatus) => {
    switch (status) {
      case TicketStatus.Open:
        return "destructive";
      case TicketStatus.Escalated:
        return "default";
      case TicketStatus.Resolved:
        return "outline";
      default:
        return "secondary";
    }
  };

  const getPriorityColor = (priority: TicketPriority) => {
    switch (priority) {
      case TicketPriority.High:
      case TicketPriority.Critical:
        return "destructive";
      case TicketPriority.Medium:
        return "default";
      case TicketPriority.Low:
        return "secondary";
      default:
        return "secondary";
    }
  };

  return (
    <div className="space-y-4">
      {(tickets ?? []).map((ticket) => (
        <div
          key={ticket.id}
          className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
          onClick={() => handleTicketClick(ticket.id)}
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-medium">{ticket.id}</span>
              <Badge variant={getStatusColor(ticket.status)}>{ticket.status}</Badge>
              <Badge variant={getPriorityColor(ticket.priority)}>{ticket.priority}</Badge>
            </div>
            <p className="text-sm font-medium">{ticket.subject}</p>
            <p className="text-xs text-muted-foreground">
              {ticket.createdByEmail} • {new Date(ticket.createdAt).toLocaleDateString()}
            </p>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                onClick={(e) => e.stopPropagation()}
                className="bg-card"
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="bg-background"
            >
              <DropdownMenuItem asChild>
                <Link href={`/dashboard/tickets/${ticket.id}`}>
                  View Ticket
                  <Eye className="mr-2 h-4 w-4" />
                </Link>
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuSub>
                <DropdownMenuSubTrigger>Quick Actions</DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  <DropdownMenuItem
                    onClick={() => {
                      setSelectedTicket(ticket.id);
                      setDialogOpen({ ...dialogOpen, category: true });
                    }}
                  >
                    Change Category
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => {
                      setSelectedTicket(ticket.id);
                      setDialogOpen({ ...dialogOpen, priority: true });
                    }}
                  >
                    Change Priority
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => {
                      setSelectedTicket(ticket.id);
                      setDialogOpen({ ...dialogOpen, status: true });
                    }}
                  >
                    Change Status
                  </DropdownMenuItem>
                  {ticket.teamId && (
                    <DropdownMenuItem
                      onClick={async () => {
                        setSelectedTicket(ticket.id);
                        // Fetch team members for the assigned team
                        if (ticket.teamId) {
                          const users = await getUsersFromTeamId(ticket.teamId);
                          setTeamMembers(users);
                          setDialogOpen({ ...dialogOpen, assign: true });
                        }
                      }}
                    >
                      Assign To
                    </DropdownMenuItem>
                  )}
                </DropdownMenuSubContent>
              </DropdownMenuSub>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                className="text-destructive focus:text-destructive"
                onClick={() => {
                  setSelectedTicket(ticket.id);
                  setDialogOpen({ ...dialogOpen, close: true });
                }}
              >
                Close Ticket
                <X className="mr-2 h-4 w-4" />
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ))}

      {/* Change Category Dialog */}
      <Dialog
        open={dialogOpen.category}
        onOpenChange={(open) => setDialogOpen({ ...dialogOpen, category: open })}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change Category</DialogTitle>
            <DialogDescription>Update the category for ticket {selectedTicket}.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select
                value={formState.categoryId}
                onValueChange={(value: string) => setFormState({ ...formState, categoryId: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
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
          <DialogFooter>
            <Button
              variant="outline"
              onClick={closeAllDialogs}
            >
              Cancel
            </Button>
            <Button
              onClick={() =>
                handleAction("category updated", {
                  categoryId: formState.categoryId,
                })
              }
              disabled={!formState.categoryId || isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                "Update Category"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Change Priority Dialog */}
      <Dialog
        open={dialogOpen.priority}
        onOpenChange={(open) => setDialogOpen({ ...dialogOpen, priority: open })}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change Priority</DialogTitle>
            <DialogDescription>Update the priority for ticket {selectedTicket}.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="priority">Priority</Label>
              <Select
                value={formState.priority}
                onValueChange={(value: TicketPriority) =>
                  setFormState({ ...formState, priority: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select priority" />
                </SelectTrigger>
                <SelectContent>
                  {priorities.map((priority) => (
                    <SelectItem
                      key={priority}
                      value={priority}
                    >
                      {priority}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={closeAllDialogs}
            >
              Cancel
            </Button>
            <Button
              onClick={() => handleAction("priority updated", { priority: formState.priority })}
              disabled={!formState.priority || isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                "Update Priority"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Change Status Dialog */}
      <Dialog
        open={dialogOpen.status}
        onOpenChange={(open) => setDialogOpen({ ...dialogOpen, status: open })}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change Status</DialogTitle>
            <DialogDescription>Update the status for ticket {selectedTicket}.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={formState.status}
                onValueChange={(value: TicketStatus) =>
                  setFormState({ ...formState, status: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  {statuses.map((status) => (
                    <SelectItem
                      key={status}
                      value={status}
                    >
                      {status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={closeAllDialogs}
            >
              Cancel
            </Button>
            <Button
              onClick={() => handleAction("status updated", { status: formState.status })}
              disabled={!formState.status || isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                "Update Status"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Assign To Dialog */}
      <Dialog
        open={dialogOpen.assign}
        onOpenChange={(open) => setDialogOpen({ ...dialogOpen, assign: open })}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Ticket</DialogTitle>
            <DialogDescription>Assign ticket {selectedTicket} to a team member.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="assignee">Assign To</Label>
              <Select
                value={formState.assignedToId}
                onValueChange={(value: string) =>
                  setFormState({ ...formState, assignedToId: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select team member" />
                </SelectTrigger>
                <SelectContent>
                  {teamMembers.map((member) => (
                    <SelectItem
                      key={member.id}
                      value={member.id}
                    >
                      {member.email || member.firstName + " " + member.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={closeAllDialogs}
            >
              Cancel
            </Button>
            <Button
              onClick={() =>
                handleAction("assigned", {
                  assignedToId: formState.assignedToId,
                })
              }
              disabled={!formState.assignedToId || isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Assigning...
                </>
              ) : (
                "Assign Ticket"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Close Ticket Dialog */}
      <Dialog
        open={dialogOpen.close}
        onOpenChange={(open) => setDialogOpen({ ...dialogOpen, close: open })}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Close Ticket</DialogTitle>
            <DialogDescription>
              Are you sure you want to close ticket {selectedTicket}? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="closeReason">
                Reason <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="closeReason"
                placeholder="Please provide a reason for closing this ticket"
                value={formState.closeReason}
                onChange={(e) => setFormState({ ...formState, closeReason: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={closeAllDialogs}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() =>
                handleAction("closed", {
                  status: TicketStatus.Resolved,
                })
              }
              disabled={!formState.closeReason || isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Closing...
                </>
              ) : (
                "Close Ticket"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Success/Error Dialog */}
      {(success || error) && (
        <Dialog
          open={!!(success || error)}
          onOpenChange={() => {
            setSuccess(null);
            setError(null);
          }}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {success ? (
                  <div className="flex items-center text-green-600">
                    <Check className="mr-2 h-5 w-5" />
                    Success
                  </div>
                ) : (
                  <div className="flex items-center text-destructive">
                    <AlertTriangle className="mr-2 h-5 w-5" />
                    Error
                  </div>
                )}
              </DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <p>{success || error}</p>
            </div>
            <DialogFooter>
              <Button
                onClick={() => {
                  setSuccess(null);
                  setError(null);
                }}
              >
                OK
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
