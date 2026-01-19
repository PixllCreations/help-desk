"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { Alert, AlertDescription } from "../ui/alert";
import { EnrichedTeam } from "@/src/entities/schemas/team/team.enriched.schema";
import { CreateTeamOptions, UpdateTeamOptions } from "@/src/entities/schemas/team/Team.schema";

interface TeamFormProps {
  open: boolean;
  onOpenChangeAction: (open: boolean) => void;
  team?: EnrichedTeam;
  onSubmitAction: (data: CreateTeamOptions | UpdateTeamOptions) => Promise<void>;
  isLoading?: boolean;
  categoryOptions?: { value: string; label: string; color?: string }[];
}

// Remove hardcoded category options - now passed as props

const colorOptions = [
  "#3B82F6", // Blue
  "#10B981", // Green
  "#EF4444", // Red
  "#F59E0B", // Yellow
  "#8B5CF6", // Purple
  "#F97316", // Orange
  "#06B6D4", // Cyan
  "#84CC16", // Lime
];

export function TeamForm({
  open,
  onOpenChangeAction,
  team,
  onSubmitAction,
  isLoading,
  categoryOptions = [],
}: TeamFormProps) {
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isValid },
  } = useForm<CreateTeamOptions | UpdateTeamOptions>({
    defaultValues: team
      ? {
          id: team.id,
          name: team.name,
          description: team.description || "",
          categoryIds: team.categoryIds,
          color: team.color || "#3B82F6",
          isActive: team.isActive,
        }
      : {
          name: "",
          description: "",
          categoryIds: [],
          color: "#3B82F6",
          isActive: true,
        },
  });

  const selectedColor = watch("color");

  const handleFormSubmit = async (data: any) => {
    try {
      setError(null);
      await onSubmitAction(data);
      reset();
      onOpenChangeAction(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      reset();
      setError(null);
    }
    onOpenChangeAction(newOpen);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpenChange}
    >
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{team ? "Edit Team" : "Create New Team"}</DialogTitle>
          <DialogDescription>
            {team
              ? "Update the team information below."
              : "Create a new team to organize your support staff."}
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(handleFormSubmit)}
          className="space-y-4"
        >
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="name">Team Name</Label>
            <Input
              id="name"
              {...register("name")}
              placeholder="Enter team name"
            />
            {errors.name && <p className="text-sm text-red-600">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              {...register("description")}
              placeholder="Describe the team's responsibilities"
              rows={3}
            />
            {errors.description && (
              <p className="text-sm text-red-600">{errors.description.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="categories">Primary Category</Label>
            <Select
              value={watch("categoryIds")?.[0] || ""}
              onValueChange={(value) => setValue("categoryIds", [value])}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select primary category" />
              </SelectTrigger>
              <SelectContent>
                {categoryOptions.map((option) => (
                  <SelectItem
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.categoryIds && (
              <p className="text-sm text-red-600">{errors.categoryIds.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Team Color</Label>
            <div className="flex flex-wrap gap-2">
              {colorOptions.map((color) => (
                <button
                  key={color}
                  type="button"
                  className={`w-8 h-8 rounded-full border-2 ${
                    selectedColor === color ? "border-gray-900" : "border-gray-300"
                  }`}
                  style={{ backgroundColor: color }}
                  onClick={() => setValue("color", color)}
                />
              ))}
            </div>
            {errors.color && <p className="text-sm text-red-600">{errors.color.message}</p>}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!isValid || isLoading}
            >
              {isLoading ? "Saving..." : team ? "Update Team" : "Create Team"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
