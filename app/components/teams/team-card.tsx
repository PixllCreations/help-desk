"use client";

import Link from "next/link";
import { MoreHorizontal, Users, TicketIcon, TrendingUp, Settings } from "lucide-react";
import { Card, CardContent, CardHeader } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { EnrichedTeam } from "@/src/entities/schemas/team/team.enriched.schema";

interface TeamCardProps {
  team: EnrichedTeam;
  categoryOptions?: { value: string; label: string; color: string }[];
  onEdit?: (team: EnrichedTeam) => void;
  onDelete?: (teamId: string) => void;
}

export function TeamCard({ team, categoryOptions = [], onEdit, onDelete }: TeamCardProps) {
  const getCategoryInfo = (categoryId: string) => {
    const categoryOption = categoryOptions.find(cat => cat.value === categoryId);
    return {
      label: categoryOption?.label || categoryId,
      color: categoryOption?.color || "#6B7280",
    };
  };

  const getSLAColor = (compliance: number) => {
    if (compliance >= 95) return "text-green-600";
    if (compliance >= 90) return "text-yellow-600";
    return "text-red-600";
  };

  return (
    <Card
      className="group cursor-pointer transition-all duration-200 ease-out hover:shadow-lg hover:-translate-y-0.5 hover:bg-accent/5"
      onClick={() => onEdit?.(team)}
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div className="flex items-center space-x-2">
          <div
            className="w-3 h-3 rounded-full transition-transform duration-200 ease-out group-hover:scale-110"
            style={{ backgroundColor: team.color }}
          />
          <Link
            href={`/dashboard/teams/${team.id}`}
            className="font-semibold text-lg hover:underline"
          >
            {team.name}
          </Link>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
              onClick={(e) => e.stopPropagation()}
            >
              <MoreHorizontal className="h-4 w-4" />
              <span className="sr-only">Open menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
            <DropdownMenuItem asChild>
              <Link href={`/dashboard/teams/${team.id}`}>
                <Settings className="mr-2 h-4 w-4" />
                View Details
              </Link>
            </DropdownMenuItem>
            {onEdit && (
              <DropdownMenuItem onClick={(e) => {
                e.stopPropagation();
                onEdit(team);
              }}>
                <Settings className="mr-2 h-4 w-4" />
                Edit Team
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            {onDelete && (
              <DropdownMenuItem
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(team.id);
                }}
                className="text-red-600"
              >
                Delete Team
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex gap-2">
            {team.categoryIds.map((categoryId: string) => {
              const categoryInfo = getCategoryInfo(categoryId);
              return (
                <Badge
                  key={categoryId}
                  variant="outline"
                  className="border"
                  style={{ 
                    borderColor: categoryInfo.color,
                    backgroundColor: `${categoryInfo.color}15`,
                    color: categoryInfo.color
                  }}
                >
                  {categoryInfo.label}
                </Badge>
              );
            })}
          </div>
          <Badge
            variant={team.isActive ? "default" : "secondary"}
            className={team.isActive ? "bg-green-100 text-green-800" : ""}
          >
            {team.isActive ? "Active" : "Inactive"}
          </Badge>
        </div>

        <p className="text-base text-muted-foreground line-clamp-2">{team.description}</p>

        <div className="grid grid-cols-2 gap-4 text-base">
          <div className="flex items-center space-x-2">
            <Users className="h-4 w-4 text-muted-foreground transition-colors duration-200 group-hover:text-primary" />
            <span className="font-medium">{team.memberCount || 0}</span>
            <span className="text-muted-foreground">members</span>
          </div>
          <div className="flex items-center space-x-2">
            <TicketIcon className="h-4 w-4 text-muted-foreground transition-colors duration-200 group-hover:text-primary" />
            <span className="font-medium">{team.activeTickets || 0}</span>
            <span className="text-muted-foreground">active</span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-base">
            <span className="text-muted-foreground">SLA Compliance</span>
            <span className={`font-medium ${getSLAColor(team.slaCompliance || 100)}`}>
              {team.slaCompliance || 100}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300 group-hover:bg-primary"
              style={{ width: `${team.slaCompliance || 100}%` }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between text-base">
          <span className="text-muted-foreground">Resolved this month</span>
          <div className="flex items-center space-x-1">
            <TrendingUp className="h-3 w-3 text-green-600 transition-transform duration-200 group-hover:scale-110" />
            <span className="font-medium">{team.resolvedThisMonth || 0}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
