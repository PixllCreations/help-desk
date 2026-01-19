"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/app/components/ui/dialog";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Textarea } from "@/app/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/components/ui/select";
import { TicketCategory, TicketPriority, TicketStatus } from "@/src/entities/enums";
import { createTicket } from "@/app/actions/tickets/ticket";
import { CreateTicketDTO } from "@/src/interface-adapters/dtos/ticket.dto";
import {
  getKnowledgeBaseCategories,
  KnowledgeBaseCategory,
} from "../actions/knowledge-base/categories";

interface CreateTicketDialogProps {
  className?: string;
  size?: "sm" | "default" | "lg" | "icon";
  onTicketCreated?: () => void;
}

export function CreateTicketDialog({ className, size = "default", onTicketCreated }: CreateTicketDialogProps) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const [categories, setCategories] = useState<KnowledgeBaseCategory[]>([]);

  const fetchCategories = async () => {
    const res = await getKnowledgeBaseCategories();
    if (!res.success || !res.categories) {
      setCategories([]);
      return;
    }
    setCategories(res.categories);
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);

    const formData = new FormData(event.currentTarget);
    const ticketData: CreateTicketDTO = {
      subject: formData.get("subject") as string,
      description: formData.get("description") as string,
      categoryId: formData.get("categoryId") as string,
      emailThreadId: null,
      priority: TicketPriority.Medium, // Default priority
      status: TicketStatus.Open, // Default status for new tickets
      createdById: null,
      createdByEmail: formData.get("email") as string,
      resolutionTimeMs: null,
      teamId: null,
    };

    try {
      await createTicket({
        subject: ticketData.subject,
        description: ticketData.description,
        priority: ticketData.priority,
        createdByEmail: ticketData.createdByEmail,
        categoryId: ticketData.categoryId,
      });

      setOpen(false);
      router.refresh(); // Refresh the page to show the new ticket
      onTicketCreated?.(); // Call the callback to refresh the tickets list
    } catch (error) {
      console.error("Failed to create ticket:", error);
      setError(error instanceof Error ? error.message : "Failed to create ticket");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
    >
      <DialogTrigger asChild>
        <Button
          className={className}
          size={size}
        >
          Create New Ticket
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Create New Ticket</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={handleSubmit}
          className="space-y-4"
        >
          <div className="space-y-2">
            <label
              htmlFor="userEmail"
              className="text-sm font-medium"
            >
              Email
            </label>
            <Input
              id="userEmail"
              name="email"
              type="email"
              required
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="subject"
              className="text-sm font-medium"
            >
              Subject
            </label>
            <Input
              id="subject"
              name="subject"
              required
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="description"
              className="text-sm font-medium"
            >
              Description
            </label>
            <Textarea
              id="description"
              name="description"
              required
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="category"
              className="text-sm font-medium"
            >
              Category
            </label>
            <Select
              name="categoryId"
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem
                    key={category.id}
                    value={category.id}
                  >
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* <div className="space-y-2">
            <label
              htmlFor="contactPhone"
              className="text-sm font-medium"
            >
              Phone Number
            </label>
            <Input
              id="contactPhone"
              name="contactPhone"
              type="tel"
              required
            />
          </div> */}

          {error && <div className="text-sm text-red-500">{error}</div>}

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
            >
              {isLoading ? "Creating..." : "Create Ticket"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
