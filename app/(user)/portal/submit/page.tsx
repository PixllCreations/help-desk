"use client";

import type React from "react";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { Textarea } from "@/app/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/components/ui/select";
import { Upload, CheckCircle, AlertCircle } from "lucide-react";
import { createTicket } from "@/app/actions/tickets/ticket";
import { TicketPriority } from "@/src/entities/enums";
import { Alert, AlertDescription } from "@/app/components/ui/alert";
import {
  getKnowledgeBaseCategories,
  KnowledgeBaseCategory,
} from "@/app/actions/knowledge-base/categories";

export default function SubmitTicketPage() {
  const router = useRouter();
  const { userId } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [createdTicket, setCreatedTicket] = useState<any>(null);
  const [categories, setCategories] = useState<KnowledgeBaseCategory[]>([]);
  const [formData, setFormData] = useState({
    email: "",
    subject: "",
    description: "",
    category: "",
  });
  const [errors, setErrors] = useState({
    subject: "",
    description: "",
    general: "",
  });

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Reset errors
    setErrors({ subject: "", description: "", general: "" });

    // Validate form
    const newErrors = { subject: "", description: "", general: "" };
    if (!formData.subject.trim()) {
      newErrors.subject = "Subject is required";
    }
    if (!formData.description.trim()) {
      newErrors.description = "Description is required";
    }

    if (newErrors.subject || newErrors.description) {
      setErrors(newErrors);
      return;
    }

    if (!userId) {
      setErrors({ ...newErrors, general: "You must be logged in to submit a ticket" });
      return;
    }

    setIsSubmitting(true);

    try {
      const ticket = await createTicket({
        subject: formData.subject,
        description: formData.description,
        priority: TicketPriority.Medium,
        createdByEmail: formData.email,
        categoryId: formData.category || null,
      });

      setCreatedTicket(ticket);
      setSubmitted(true);

      setTimeout(() => {
        router.push(`/portal/tickets/${ticket.id}`);
      }, 3000);
    } catch (error) {
      console.error("Error creating ticket:", error);
      setErrors({
        subject: "",
        description: "",
        general:
          error instanceof Error ? error.message : "Failed to create ticket. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  if (submitted && createdTicket) {
    return (
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight">Ticket Submitted Successfully</h1>
          <p className="text-muted-foreground">
            Your support request has been received and assigned ticket ID {createdTicket.id}.
          </p>
        </div>

        <Card className="max-w-2xl">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold">Ticket Created</h3>
                <p className="text-sm text-muted-foreground">Subject: {createdTicket.subject}</p>
                <p className="text-sm text-muted-foreground">Priority: {createdTicket.priority}</p>
                <p className="text-sm text-muted-foreground">
                  Our support team will respond as soon as possible.
                </p>
              </div>
            </div>
          </CardContent>
          <CardFooter className="gap-2">
            <Button
              onClick={() => router.push(`/portal/tickets/${createdTicket.id}`)}
              variant="default"
            >
              View Ticket
            </Button>
            <Button
              onClick={() => router.push("/portal")}
              variant="outline"
            >
              Return to Portal
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Submit Support Ticket</h1>
        <p className="text-muted-foreground">
          Describe your issue and we'll get back to you as soon as possible.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="max-w-2xl space-y-6"
      >
        <Card>
          <CardHeader>
            <CardTitle>Ticket Information</CardTitle>
            <CardDescription>
              Please provide as much detail as possible to help us resolve your issue quickly.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {errors.general && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{errors.general}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">Email Address *</Label>
              <Input
                id="email"
                type="email"
                placeholder="your.email@company.com"
                value={formData.email}
                onChange={(e) => handleInputChange("email", e.target.value)}
                required
              />
              <p className="text-xs text-muted-foreground">
                We'll use this email to send updates about your ticket and our response.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="subject">Subject *</Label>
              <Input
                id="subject"
                placeholder="Brief description of your issue"
                value={formData.subject}
                onChange={(e) => handleInputChange("subject", e.target.value)}
                required
              />
              {errors.subject && <p className="text-sm text-red-600">{errors.subject}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Category *</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => handleInputChange("category", value)}
                required
              >
                <SelectTrigger id="category">
                  <SelectValue placeholder="Select category" />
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

            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                placeholder="Please describe your issue in detail. Include any error messages, steps you've already tried, and when the problem started."
                className="min-h-[120px]"
                value={formData.description}
                onChange={(e) => handleInputChange("description", e.target.value)}
                required
              />
              {errors.description && <p className="text-sm text-red-600">{errors.description}</p>}
            </div>

            {/* <div className="space-y-2">
              <Label>Attachments</Label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                <Upload className="mx-auto h-8 w-8 text-gray-400" />
                <p className="mt-2 text-sm text-gray-600">
                  Drag and drop files here, or{" "}
                  <button
                    type="button"
                    className="text-blue-600 hover:underline"
                  >
                    browse
                  </button>
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Supported formats: PNG, JPG, PDF, DOC, TXT (max 10MB)
                </p>
              </div>
            </div> */}
          </CardContent>
          <CardFooter className="flex justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={
                isSubmitting ||
                !formData.email ||
                !formData.subject ||
                !formData.category ||
                !formData.description
              }
            >
              {isSubmitting ? "Submitting..." : "Submit Ticket"}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}
