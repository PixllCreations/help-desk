"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { addHours, format } from "date-fns";
import {
  AlertTriangle,
  ArrowLeft,
  Clock,
  ExternalLink,
  MessageSquare,
  PlusCircle,
} from "lucide-react";
import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/app/components/ui/card";
import { Separator } from "@/app/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/app/components/ui/tabs";
import { Textarea } from "@/app/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/components/ui/select";
import Link from "next/link";
import { TicketStatus, TicketPriority, SLAStatus, Role } from "@/src/entities/enums";
import { getTicket, updateTicket } from "@/app/actions/tickets/ticket";
import { getTicketMessages, createTicketMessage } from "@/app/actions/tickets/messages";
import { getUsers } from "@/app/actions/users/users";
import { getEnrichedTeams } from "@/app/actions/teams/teams";
import { TicketDTO } from "@/src/interface-adapters/dtos/ticket.dto";
import { UserDTO } from "@/src/interface-adapters/dtos/user.dto";
import { EnrichedTeam } from "@/src/entities/schemas/team/team.enriched.schema";
import { getUsersFromTeamId } from "../actions/teams/get-team-members";

interface EnrichedMessage {
  id: string;
  content: string;
  authorType: Role;
  authorEmail: string;
  createdAt: string;
  internalOnly: boolean;
  author?: {
    id: any;
    firstName: any;
    lastName: any;
    avatarUrl: any;
  } | null;
}

export function TicketDetail() {
  const router = useRouter();
  const params = useParams();
  const ticketId = params.id as string;
  const [ticket, setTicket] = useState<TicketDTO | null>(null);
  const [messages, setMessages] = useState<EnrichedMessage[]>([]);
  const [users, setUsers] = useState<UserDTO[]>([]);
  const [teams, setTeams] = useState<EnrichedTeam[]>([]);
  const [assigneeUsers, setAssigneeUsers] = useState<UserDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newNote, setNewNote] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  const determineSLAStatus = (slaExpiry?: Date | null): SLAStatus => {
    const now = new Date();
    if (slaExpiry) {
      if (slaExpiry <= addHours(now, 2) && slaExpiry > now) {
        return SLAStatus.Warning;
      } else if (slaExpiry <= now) {
        return SLAStatus.Breach;
      }
    }
    return SLAStatus.Normal;
  };

  // Load initial data
  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const [ticketResult, usersResult, teamsResult] = await Promise.all([
          getTicket(ticketId),
          getUsers(),
          getEnrichedTeams(),
        ]);

        if (!ticketResult) {
          throw new Error("Ticket not found");
        }

        setTicket(ticketResult as TicketDTO);
        setUsers(usersResult);
        setTeams(teamsResult);
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [ticketId]);

  // Load messages separately
  useEffect(() => {
    async function fetchMessages() {
      if (!ticketId) return;

      try {
        setMessagesLoading(true);
        const messagesResult = await getTicketMessages(ticketId);
        setMessages(messagesResult);
      } catch (err) {
        console.error("Error loading messages:", err);
      } finally {
        setMessagesLoading(false);
      }
    }

    fetchMessages();
  }, [ticketId]);

  // Load assignee users options when ticket team changes
  useEffect(() => {
    async function fetchAssigneeUsers() {
      if (!ticket?.teamId) {
        setAssigneeUsers([]);
        return;
      }

      try {
        const teamUsers = await getUsersFromTeamId(ticket.teamId);
        setAssigneeUsers(teamUsers);
      } catch (err) {
        console.error("Error loading team users:", err);
        setAssigneeUsers([]);
      }
    }

    fetchAssigneeUsers();
  }, [ticket?.teamId]);

  const handleStatusChange = async (newStatus: TicketStatus) => {
    if (!ticket) return;
    setIsUpdating(true);
    try {
      const result = await updateTicket({
        id: ticketId,
        status: newStatus,
      });
      if (!result) {
        throw new Error("Failed to update ticket");
      }
      setTicket(result as TicketDTO);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update ticket");
    } finally {
      setIsUpdating(false);
    }
  };

  const handlePriorityChange = async (newPriority: TicketPriority) => {
    if (!ticket) return;
    setIsUpdating(true);
    try {
      const result = await updateTicket({
        id: ticketId,
        priority: newPriority,
      });
      if (!result) {
        throw new Error("Failed to update ticket");
      }
      setTicket(result as TicketDTO);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update ticket");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleTeamChange = async (newTeamId: string) => {
    if (!ticket) return;
    setIsUpdating(true);
    try {
      const teamIdToUpdate = newTeamId === "unassigned" ? null : newTeamId;
      console.log("Updating team to:", teamIdToUpdate, "from value:", newTeamId);

      const result = await updateTicket({
        id: ticketId,
        teamId: teamIdToUpdate,
      });
      if (!result) {
        throw new Error("Failed to update ticket");
      }
      console.log("Update result:", result);
      setTicket(result as TicketDTO);
    } catch (err) {
      console.error("Error updating team:", err);
      setError(err instanceof Error ? err.message : "Failed to update ticket");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleAssigneeChange = async (newAssigneeId: string) => {
    if (!ticket) return;
    setIsUpdating(true);
    try {
      const result = await updateTicket({
        id: ticketId,
        assignedToId: newAssigneeId === "unassigned" ? null : newAssigneeId,
      });
      if (!result) {
        throw new Error("Failed to update ticket");
      }
      setTicket(result as TicketDTO);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update ticket");
    } finally {
      setIsUpdating(false);
    }
  };

  const refreshMessages = async () => {
    try {
      setMessagesLoading(true);
      const messagesResult = await getTicketMessages(ticketId);
      setMessages(messagesResult);
    } catch (err) {
      console.error("Error refreshing messages:", err);
    } finally {
      setMessagesLoading(false);
    }
  };

  const handleAddNote = async () => {
    if (!ticket || !newNote.trim()) return;
    setIsUpdating(true);
    try {
      await createTicketMessage(ticketId, {
        content: newNote.trim(),
        authorType: Role.Staff,
        internalOnly: true,
      });

      setNewNote("");

      // Refresh both users and messages to ensure data consistency
      const [updatedUsers] = await Promise.all([getUsers(), refreshMessages()]);
      setUsers(updatedUsers);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add note");
    } finally {
      setIsUpdating(false);
    }
  };

  // Helper functions to get display names
  const getUserDisplayName = (userId: string | null | undefined): string => {
    if (!userId) return "Unassigned";
    const user = users.find((u) => u.id === userId);
    if (!user) return "Unknown User";
    return user.email
      ? user.email
      : user.firstName && user.lastName
      ? `${user.firstName} ${user.lastName}`
      : "Unknown User";
  };

  const getTeamDisplayName = (teamId: string | null | undefined): string => {
    if (!teamId) return "Unassigned";
    const team = teams.find((t) => t.id === teamId);
    return team?.name || "Unknown Team";
  };

  const getInternalMessages = () => {
    return messages.filter((msg) => msg.internalOnly && msg.authorType === Role.Staff);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 animate-spin" />
          <p>Loading ticket details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh]">
        <h1 className="text-2xl font-bold text-red-600">Error</h1>
        <p className="text-muted-foreground">{error}</p>
        <Button
          asChild
          className="mt-4"
        >
          <Link href="/dashboard/tickets">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to tickets
          </Link>
        </Button>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh]">
        <h1 className="text-2xl font-bold">Ticket not found</h1>
        <p className="text-muted-foreground">
          The ticket you&apos;re looking for doesn&apos;t exist or has been deleted.
        </p>
        <Button
          asChild
          className="mt-4"
        >
          <Link href="/dashboard/tickets">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to tickets
          </Link>
        </Button>
      </div>
    );
  }

  const internalMessages = getInternalMessages();

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            asChild
          >
            <Link href="/dashboard/tickets">
              <ArrowLeft className="h-4 w-4" />
              <span className="sr-only">Back</span>
            </Link>
          </Button>
          <h1 className="text-2xl font-bold tracking-tight">{ticket.subject}</h1>
          {determineSLAStatus(ticket.slaExpiry) === SLAStatus.Warning && (
            <Badge
              variant="outline"
              className="bg-yellow-50 text-yellow-600 border-yellow-200 dark:bg-yellow-950 dark:text-yellow-300 dark:border-yellow-800"
            >
              <Clock className="mr-1 h-3 w-3" />
              SLA Warning
            </Badge>
          )}
          {determineSLAStatus(ticket.slaExpiry) === SLAStatus.Breach && (
            <Badge
              variant="outline"
              className="bg-red-50 text-red-600 border-red-200 dark:bg-red-950 dark:text-red-300 dark:border-red-800"
            >
              <AlertTriangle className="mr-1 h-3 w-3" />
              SLA Breached
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-2 mt-2 sm:mt-0">
          <Button
            variant="outline"
            onClick={() => router.push(`/portal/tickets/${ticketId}`)}
          >
            <MessageSquare className="mr-2 h-4 w-4" />
            Reply
          </Button>
          <Button>
            <ExternalLink className="mr-2 h-4 w-4" />
            Escalate to Jira
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="md:col-span-2 space-y-5">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Ticket Information</CardTitle>
              <CardDescription>
                {ticket.id} • Created on{" "}
                {ticket.createdAt
                  ? format(new Date(ticket.createdAt), "MMMM d, yyyy 'at' h:mm a")
                  : "Unknown"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="prose dark:prose-invert max-w-none">
                <p>{ticket.description}</p>
              </div>
            </CardContent>
          </Card>

          <Tabs defaultValue="internal-notes">
            <TabsList>
              <TabsTrigger value="internal-notes">Internal Notes</TabsTrigger>
              <TabsTrigger value="activity">Activity Log</TabsTrigger>
            </TabsList>
            <TabsContent
              value="internal-notes"
              className="space-y-4"
            >
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Add Internal Note</CardTitle>
                  <CardDescription>
                    Notes are only visible to support staff, not to the customer
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Textarea
                    placeholder="Add your internal notes here..."
                    className="min-h-[100px]"
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                  />
                </CardContent>
                <CardFooter className="flex justify-end">
                  <Button
                    disabled={!newNote.trim() || isUpdating}
                    onClick={handleAddNote}
                  >
                    <PlusCircle className="mr-2 h-4 w-4" />
                    {isUpdating ? "Adding..." : "Add Note"}
                  </Button>
                </CardFooter>
              </Card>

              {messagesLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Clock className="h-4 w-4 animate-spin mr-2" />
                  <span>Loading messages...</span>
                </div>
              ) : (
                <div className="space-y-4">
                  {internalMessages.length === 0 ? (
                    <Card>
                      <CardContent className="py-6 text-center text-muted-foreground">
                        No internal notes yet
                      </CardContent>
                    </Card>
                  ) : (
                    internalMessages.map((message) => (
                      <Card key={message.id}>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm font-medium">
                            {message.author
                              ? message.author.firstName && message.author.lastName
                                ? `${message.author.firstName} ${message.author.lastName}`
                                : message.authorEmail
                              : message.authorEmail}
                          </CardTitle>
                          <CardDescription>
                            {message.createdAt
                              ? format(new Date(message.createdAt), "MMMM d, yyyy 'at' h:mm a")
                              : "Unknown"}
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          <p className="text-sm">{message.content}</p>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              )}
            </TabsContent>
            <TabsContent value="activity">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Activity Log</CardTitle>
                  <CardDescription>Recent activity on this ticket</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-start gap-2">
                      <div className="h-2 w-2 rounded-full bg-blue-500 mt-2" />
                      <div>
                        <p className="text-sm font-medium">Ticket created</p>
                        <p className="text-xs text-muted-foreground">
                          {ticket.createdAt
                            ? format(new Date(ticket.createdAt), "MMMM d, yyyy 'at' h:mm a")
                            : "Unknown"}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <div className="h-2 w-2 rounded-full bg-purple-500 mt-2" />
                      <div>
                        <p className="text-sm font-medium">
                          Assigned to {getUserDisplayName(ticket.assignedToId)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {ticket.updatedAt
                            ? format(new Date(ticket.updatedAt), "MMMM d, yyyy 'at' h:mm a")
                            : "Unknown"}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <div className="h-2 w-2 rounded-full bg-yellow-500 mt-2" />
                      <div>
                        <p className="text-sm font-medium">Status changed to {ticket.status}</p>
                        <p className="text-xs text-muted-foreground">
                          {ticket.updatedAt
                            ? format(new Date(ticket.updatedAt), "MMMM d, yyyy 'at' h:mm a")
                            : "Unknown"}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Ticket Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Status</h4>
                <Select
                  value={ticket.status}
                  onValueChange={handleStatusChange}
                  disabled={isUpdating}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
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
              </div>

              <div className="space-y-2">
                <h4 className="text-sm font-medium">Priority</h4>
                <Select
                  value={ticket.priority}
                  onValueChange={handlePriorityChange}
                  disabled={isUpdating}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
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
              </div>

              <div className="space-y-2">
                <h4 className="text-sm font-medium">Assigned Team</h4>
                <Select
                  key={`team-select-${ticket.teamId || "unassigned"}`}
                  value={ticket.teamId || "unassigned"}
                  onValueChange={handleTeamChange}
                  disabled={isUpdating}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select team" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unassigned">Unassigned</SelectItem>
                    {teams.map((team) => (
                      <SelectItem
                        key={team.id}
                        value={team.id}
                      >
                        {team.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {ticket.teamId && (
                <div className="space-y-2">
                  <h4 className="text-sm font-medium">Assigned To</h4>
                  <Select
                    value={ticket.assignedToId || "unassigned"}
                    onValueChange={handleAssigneeChange}
                    disabled={isUpdating}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select agent" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="unassigned">Unassigned</SelectItem>
                      {assigneeUsers.map((user) => (
                        <SelectItem
                          key={user.id}
                          value={user.id}
                        >
                          {getUserDisplayName(user.id)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <Separator />

              <div className="space-y-2">
                <div className="flex justify-between">
                  <h4 className="text-sm font-medium">Created</h4>
                  <span className="text-sm text-muted-foreground">
                    {ticket.createdAt
                      ? format(new Date(ticket.createdAt), "MMM d, yyyy")
                      : "Unknown"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <h4 className="text-sm font-medium">Last Updated</h4>
                  <span className="text-sm text-muted-foreground">
                    {ticket.updatedAt
                      ? format(new Date(ticket.updatedAt), "MMM d, yyyy")
                      : "Unknown"}
                  </span>
                </div>
                {ticket.slaExpiry && (
                  <div className="flex justify-between">
                    <h4 className="text-sm font-medium">SLA Expiry</h4>
                    <span
                      className={`text-sm ${
                        determineSLAStatus(ticket.slaExpiry) === SLAStatus.Breach
                          ? "text-red-500 font-medium"
                          : determineSLAStatus(ticket.slaExpiry) === SLAStatus.Warning
                          ? "text-yellow-500 font-medium"
                          : "text-muted-foreground"
                      }`}
                    >
                      {ticket.slaExpiry
                        ? format(new Date(ticket.slaExpiry), "MMM d, yyyy h:mm a")
                        : "No SLA"}
                    </span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
