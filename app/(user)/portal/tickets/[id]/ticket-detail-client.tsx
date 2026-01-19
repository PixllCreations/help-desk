"use client";

import { useState } from "react";
import { format } from "date-fns";
import { MessageSquare, Send, User, UserCheck } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/app/components/ui/avatar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/app/components/ui/card";
import { Textarea } from "@/app/components/ui/textarea";
import { Alert, AlertDescription } from "@/app/components/ui/alert";
import { Badge } from "@/app/components/ui/badge";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { createTicketMessage } from "@/app/actions/tickets/messages";
import { Role } from "@/src/entities/enums";

interface MessageAuthor {
  id: string | null;
  firstName: string | null;
  lastName: string | null;
  avatarUrl: string | null;
}

interface EnrichedMessage {
  id: string;
  content: string;
  authorType: Role;
  authorEmail: string;
  createdAt: string;
  internalOnly: boolean;
  author?: MessageAuthor | null;
}

interface TicketDetailClientProps {
  ticket: any; // TODO: Type this properly with TicketDTO
  messages: EnrichedMessage[]; // Enhanced messages with author data
}

export function TicketDetailClient({ ticket, messages }: TicketDetailClientProps) {
  const [newMessage, setNewMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const router = useRouter();
  const { user } = useUser();

  // Helper function to get user avatar
  const getUserAvatar = (message: EnrichedMessage) => {
    // If message has author data with avatar, use it
    if (message.author?.avatarUrl) {
      return message.author.avatarUrl;
    }
    
    // Fallback to current user's Clerk image for user messages
    if (message.authorType === Role.User && user) {
      return user.imageUrl;
    }
    
    // No avatar available
    return null;
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim()) return;

    setIsLoading(true);
    setError(null);
    setSuccessMessage(null);

    try {
      await createTicketMessage(ticket.id, {
        content: newMessage,
        authorType: Role.User,
        internalOnly: false,
      });

      setNewMessage("");
      setSuccessMessage("Message sent successfully!");
      
      // Refresh the page to show the new message
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send message");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Conversation */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            <CardTitle>Conversation</CardTitle>
          </div>
          <CardDescription>
            Messages and updates for this ticket
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {messages.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <MessageSquare className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No messages yet.</p>
                <p className="text-sm">Be the first to add a message to this ticket.</p>
              </div>
            ) : (
              messages.map((message, index) => (
                <div
                  key={message.id}
                  className={`flex gap-3 ${
                    message.authorType === Role.Staff ? "flex-row-reverse" : ""
                  }`}
                >
                  <div className="flex-shrink-0">
                    <Avatar className="w-8 h-8">
                      <AvatarImage src={getUserAvatar(message) || undefined} alt="Profile" />
                      <AvatarFallback 
                        className={`${
                          message.authorType === Role.Staff
                            ? "bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-300"
                            : "bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary"
                        }`}
                      >
                        {message.authorType === Role.Staff ? (
                          <UserCheck className="h-4 w-4" />
                        ) : (
                          <User className="h-4 w-4" />
                        )}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                  <div
                    className={`flex-1 max-w-2xl ${
                      message.authorType === Role.Staff ? "text-right" : ""
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium">
                        {message.authorType === Role.Staff ? "Support Agent" : "You"}
                      </span>
                      <Badge variant="outline" className="text-xs">
                        {message.authorType === Role.Staff ? "Staff" : "Customer"}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(message.createdAt), "MMM d, yyyy 'at' h:mm a")}
                      </span>
                    </div>
                    <div
                      className={`p-3 rounded-lg text-sm ${
                        message.authorType === Role.Staff
                          ? "bg-blue-50 border border-blue-200 text-blue-900 dark:bg-blue-950 dark:border-blue-800 dark:text-blue-100"
                          : "bg-primary text-primary-foreground dark:bg-primary dark:text-primary-foreground"
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{message.content}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Reply Section */}
      <Card>
        <CardHeader>
          <CardTitle>Add Reply</CardTitle>
          <CardDescription>
            Send a message to continue the conversation
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            
            {successMessage && (
              <Alert>
                <AlertDescription>{successMessage}</AlertDescription>
              </Alert>
            )}

            <div>
              <Textarea
                placeholder="Type your message here..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                className="min-h-[100px]"
                disabled={isLoading}
              />
            </div>

            <div className="flex justify-end">
              <Button
                onClick={handleSendMessage}
                disabled={!newMessage.trim() || isLoading}
                className="gap-2"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-background border-t-foreground" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Send Message
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
}