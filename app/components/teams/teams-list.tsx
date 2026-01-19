"use client";

import { useState } from "react";
import { Card, CardContent } from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { Badge } from "@/app/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/components/ui/select";
import { Checkbox } from "@/app/components/ui/checkbox";
import { Textarea } from "@/app/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/app/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/app/components/ui/tabs";
import { Alert, AlertDescription } from "@/app/components/ui/alert";
import { Search, Plus, AlertTriangle, Trash2, MoreHorizontal } from "lucide-react";
import { EnrichedTeam } from "@/src/entities/schemas/team/team.enriched.schema";
import {
  createTeam,
  updateTeam,
  addTeamMember,
  removeTeamMember,
  updateTeamMemberRole,
  getEnrichedTeams,
  deleteTeam,
} from "@/app/actions/teams/teams";
import { getUsersFromTeamId, getTeamMembers } from "@/app/actions/teams/get-team-members";
import { CreateTeamOptions, UpdateTeamOptions } from "@/src/entities/schemas/team/Team.schema";
import { TeamRole } from "@/src/entities/enums/team/TeamRole.enum";
import { TeamCard } from "./team-card";
import { User } from "@/src/entities/schemas";
import { useToast } from "@/app/hooks/use-toast";

interface TeamsListProps {
  teams: EnrichedTeam[];
  categoryOptions: { value: string; label: string; color: string }[];
  colorOptions: string[];
}

export function TeamsList({ teams: initialTeams, categoryOptions, colorOptions }: TeamsListProps) {
  const { toast } = useToast();
  const [teams, setTeams] = useState<EnrichedTeam[]>(initialTeams);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedTeam, setSelectedTeam] = useState<EnrichedTeam | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isAddMemberDialogOpen, setIsAddMemberDialogOpen] = useState(false);
  const [newTeam, setNewTeam] = useState<Partial<EnrichedTeam>>({
    name: "",
    description: "",
    categoryIds: [],
    color: "#3B82F6",
  });
  const [newMember, setNewMember] = useState({
    email: "",
    role: TeamRole.Member,
  });
  const [teamMembers, setTeamMembers] = useState<User[]>([]);
  const [memberRoles, setMemberRoles] = useState<Record<string, TeamRole>>({});
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [memberErrors, setMemberErrors] = useState<string[]>([]);

  // Calculate team count per category
  const getCategoryTeamCount = (categoryValue: string) => {
    return teams.filter((team) => team.categoryIds.includes(categoryValue)).length;
  };

  // Get category options with team counts
  const getCategoryOptionsWithCounts = () => {
    return categoryOptions.map((category) => ({
      ...category,
      teamCount: getCategoryTeamCount(category.value),
    }));
  };

  // Fetch team members when a team is selected
  const fetchTeamMembers = async (teamId: string) => {
    setLoadingMembers(true);
    try {
      // Fetch both users and team member data (which includes roles)
      const [users, teamMembersData] = await Promise.all([
        getUsersFromTeamId(teamId),
        getTeamMembers(teamId),
      ]);

      setTeamMembers(users || []);

      // Create a map of userId to role from the team members data
      const rolesMap: Record<string, TeamRole> = {};
      if (teamMembersData.members) {
        teamMembersData.members.forEach((member) => {
          rolesMap[member.userId] = member.role as TeamRole;
        });
      }
      setMemberRoles(rolesMap);
    } catch (error) {
      console.error("Error fetching team members:", error);
      setTeamMembers([]);
      setMemberRoles({});
    } finally {
      setLoadingMembers(false);
    }
  };

  const filteredTeams = teams.filter((team) => {
    const matchesSearch =
      team.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      team.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      selectedCategory === "all" || team.categoryIds.includes(selectedCategory);
    return matchesSearch && matchesCategory;
  });

  const handleEditTeam = (team: EnrichedTeam) => {
    setSelectedTeam(team);
    setIsEditDialogOpen(true);
    // Fetch team members when team is selected
    fetchTeamMembers(team.id);
  };

  const handleSaveTeam = async () => {
    if (!selectedTeam) return;

    try {
      const teamData: UpdateTeamOptions = {
        id: selectedTeam.id,
        name: selectedTeam.name,
        description: selectedTeam.description,
        categoryIds: selectedTeam.categoryIds,
        color: selectedTeam.color,
        isActive: selectedTeam.isActive,
      };

      const result = await updateTeam(teamData);

      if (result.success && result.team) {
        // Update local state with the updated team
        const updatedEnrichedTeam: EnrichedTeam = {
          ...selectedTeam,
          id: result.team.id,
          name: result.team.name,
          description: result.team.description || "",
          categoryIds: result.team.categoryIds || [],
          color: result.team.color || "#3B82F6",
          isActive: result.team.isActive ?? true,
          updatedAt: result.team.updatedAt,
        };

        setTeams(teams.map((team) => (team.id === selectedTeam.id ? updatedEnrichedTeam : team)));
        setIsEditDialogOpen(false);
        setSelectedTeam(null);
      } else {
        // Handle error - could show a toast or alert
        console.error("Failed to update team:", result.error);
      }
    } catch (error) {
      console.error("Error updating team:", error);
    }
  };

  const validateNewTeam = (): string[] => {
    const validationErrors: string[] = [];

    if (!newTeam.name?.trim()) {
      validationErrors.push("Team name is required");
    }

    if (!newTeam.description?.trim()) {
      validationErrors.push("Team description is required");
    }

    if (!newTeam.categoryIds?.length) {
      validationErrors.push("At least one category must be selected");
    }

    return validationErrors;
  };

  const handleAddTeam = async () => {
    const validationErrors = validateNewTeam();

    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      const teamData: CreateTeamOptions = {
        name: newTeam.name!,
        description: newTeam.description!,
        categoryIds: newTeam.categoryIds!,
        color: newTeam.color!,
        isActive: true,
      };

      const result = await createTeam(teamData);

      if (result.success && result.team) {
        // Convert TeamDTO to EnrichedTeam format for local state
        const enrichedTeam: EnrichedTeam = {
          id: result.team.id,
          name: result.team.name,
          description: result.team.description || "",
          categoryIds: result.team.categoryIds || [],
          color: result.team.color || "#3B82F6",
          isActive: result.team.isActive ?? true,
          manager: null, // TODO: Add manager support
          memberCount: 0,
          activeTickets: 0,
          createdAt: result.team.createdAt,
          updatedAt: result.team.updatedAt,
        };

        setTeams([...teams, enrichedTeam]);
        setIsAddDialogOpen(false);
        setNewTeam({
          name: "",
          description: "",
          categoryIds: [],
          color: "#3B82F6",
        });
        setErrors([]);
      } else {
        setErrors([result.error || "Failed to create team"]);
      }
    } catch (error) {
      setErrors([error instanceof Error ? error.message : "Failed to create team"]);
    }
  };

  const handleCategoryToggle = (category: string, isNewTeam = false) => {
    if (isNewTeam) {
      const currentCategories = newTeam.categoryIds || [];
      const isSelected = currentCategories.includes(category);

      if (isSelected) {
        setNewTeam({
          ...newTeam,
          categoryIds: currentCategories.filter((cat) => cat !== category),
        });
      } else {
        setNewTeam({
          ...newTeam,
          categoryIds: [...currentCategories, category],
        });
      }
    }
  };

  const validateNewMember = (): string[] => {
    const validationErrors: string[] = [];

    if (!newMember.email?.trim()) {
      validationErrors.push("Email is required");
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newMember.email)) {
      validationErrors.push("Please enter a valid email address");
    }

    if (!newMember.role) {
      validationErrors.push("Role is required");
    }

    return validationErrors;
  };

  const handleRemoveMember = async (userId: string) => {
    if (!selectedTeam) {
      console.error("No team selected");
      return;
    }

    try {
      const result = await removeTeamMember(selectedTeam.id, userId);

      if (!result.success) {
        console.error("Failed to remove member:", result.error);
        setMemberErrors([result.error || "Failed to remove member"]);
        return;
      }

      // Clear any previous errors
      setMemberErrors([]);

      // Refresh the teams data and member list
      try {
        const [updatedTeams] = await Promise.all([
          getEnrichedTeams(),
          fetchTeamMembers(selectedTeam.id),
        ]);
        setTeams(updatedTeams);
      } catch (refreshError) {
        console.error("Failed to refresh teams data:", refreshError);
        window.location.reload();
      }
    } catch (error) {
      console.error("Exception in handleRemoveMember:", error);
      setMemberErrors([error instanceof Error ? error.message : "Failed to remove member"]);
    }
  };

  const handleUpdateMemberRole = async (userId: string, newRole: TeamRole) => {
    if (!selectedTeam) {
      console.error("No team selected");
      return;
    }

    try {
      const result = await updateTeamMemberRole(selectedTeam.id, userId, newRole);

      if (!result.success) {
        console.error("Failed to update member role:", result.error);
        setMemberErrors([result.error || "Failed to update member role"]);
        return;
      }

      // Clear any previous errors
      setMemberErrors([]);

      // Refresh the member list to show the updated role
      try {
        await fetchTeamMembers(selectedTeam.id);
      } catch (refreshError) {
        console.error("Failed to refresh member list:", refreshError);
        window.location.reload();
      }
    } catch (error) {
      console.error("Exception in handleUpdateMemberRole:", error);
      setMemberErrors([error instanceof Error ? error.message : "Failed to update member role"]);
    }
  };

  const handleAddMember = async () => {
    const validationErrors = validateNewMember();

    if (validationErrors.length > 0) {
      setMemberErrors(validationErrors);
      return;
    }

    if (!selectedTeam) {
      console.error("No team selected");
      setMemberErrors(["No team selected"]);
      return;
    }

    try {
      const result = await addTeamMember(selectedTeam.id, newMember.email, newMember.role);

      if (!result.success) {
        console.error("Server action failed:", result.error);
        setMemberErrors([result.error || "Failed to add member"]);
        return;
      }

      // Refresh the teams data to show the new member count
      try {
        const updatedTeams = await getEnrichedTeams();
        setTeams(updatedTeams);

        // Also refresh the team members list if we're viewing the same team
        if (selectedTeam) {
          await fetchTeamMembers(selectedTeam.id);
        }
      } catch (refreshError) {
        console.error("Failed to refresh teams data:", refreshError);
        window.location.reload();
        return;
      }

      setNewMember({ email: "", role: TeamRole.Member });
      setMemberErrors([]);
      setIsAddMemberDialogOpen(false);
    } catch (error) {
      console.error("Exception in handleAddMember:", error);
      setMemberErrors([error instanceof Error ? error.message : "Failed to add member"]);
    }
  };

  const categoryOptionsWithCounts = getCategoryOptionsWithCounts();

  return (
    <div className="flex flex-col gap-5 bg-background text-foreground">
      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Search teams..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-background border-border"
          />
        </div>
        <Select
          value={selectedCategory}
          onValueChange={setSelectedCategory}
        >
          <SelectTrigger className="w-full sm:w-[250px] bg-background border-border">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent className="bg-popover border-border">
            <SelectItem value="all">All Categories</SelectItem>
            {categoryOptionsWithCounts.map((category) => (
              <SelectItem
                key={category.value}
                value={category.value}
              >
                {category.label} ({category.teamCount})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          className="w-full sm:w-auto"
          onClick={() => setIsAddDialogOpen(true)}
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Team
        </Button>
      </div>

      {/* Category Overview */}
      <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">
        {categoryOptionsWithCounts.map((category) => (
          <Card
            key={category.value}
            className="bg-card border-border"
          >
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-card-foreground">{category.label}</p>
                  <p className="text-xs text-muted-foreground">
                    {category.teamCount} team{category.teamCount !== 1 ? "s" : ""}
                  </p>
                </div>
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: category.color }}
                />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Teams Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredTeams.map((team) => (
          <TeamCard
            key={team.id}
            team={team}
            categoryOptions={categoryOptions}
            onEdit={handleEditTeam}
            onDelete={async (teamId) => {
              try {
                const result = await deleteTeam(teamId);
                if (!result.success) {
                  console.error("Failed to delete team:", result.error);
                  toast({
                    title: "Failed to delete team",
                    description: result.error,
                    variant: "destructive",
                  });
                } else {
                  toast({
                    title: "Team deleted successfully",
                    variant: "default",
                  });
                  // Refresh teams list
                  const updatedTeams = await getEnrichedTeams();
                  setTeams(updatedTeams);
                }
              } catch (error) {
                console.error("Error deleting team:", error);
              }
            }}
          />
        ))}
      </div>

      {/* Add Team Dialog */}
      <Dialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
      >
        <DialogContent className="sm:max-w-[600px] bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-card-foreground">Add New Team</DialogTitle>
            <DialogDescription>
              Create a new support team with categories and color coding.
            </DialogDescription>
          </DialogHeader>

          {errors.length > 0 && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <ul className="list-disc list-inside space-y-1">
                  {errors.map((error, index) => (
                    <li key={index}>{error}</li>
                  ))}
                </ul>
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="new-team-name">Team Name</Label>
              <Input
                id="new-team-name"
                value={newTeam.name || ""}
                onChange={(e) => setNewTeam({ ...newTeam, name: e.target.value })}
                placeholder="Enter team name"
                className="bg-background border-border"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="new-team-description">Description</Label>
              <Textarea
                id="new-team-description"
                value={newTeam.description || ""}
                onChange={(e) => setNewTeam({ ...newTeam, description: e.target.value })}
                placeholder="Describe the team's responsibilities"
                className="bg-background border-border"
              />
            </div>

            <div className="space-y-2">
              <Label>Categories (select multiple)</Label>
              <div className="grid grid-cols-2 gap-2">
                {categoryOptionsWithCounts.map((category) => {
                  const isSelected = newTeam.categoryIds?.includes(category.value) || false;

                  return (
                    <div
                      key={category.value}
                      className="flex items-center space-x-2"
                    >
                      <Checkbox
                        id={`category-${category.value}`}
                        checked={isSelected}
                        onCheckedChange={() => handleCategoryToggle(category.value, true)}
                      />
                      <Label
                        htmlFor={`category-${category.value}`}
                        className="text-sm"
                      >
                        {category.label} ({category.teamCount})
                      </Label>
                    </div>
                  );
                })}
              </div>
              <p className="text-xs text-muted-foreground">
                Multiple teams can be assigned to the same category
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="primary-category">Primary Category</Label>
              <select
                id="primary-category"
                className="w-full px-3 py-2 border border-border rounded-md bg-background"
                value={newTeam.categoryIds?.[0] || ""}
                onChange={(e) => {
                  const value = e.target.value;
                  setNewTeam({
                    ...newTeam,
                    categoryIds: value ? [value] : [],
                  });
                }}
              >
                <option value="">Select primary category</option>
                {categoryOptionsWithCounts.map((category) => (
                  <option
                    key={category.value}
                    value={category.value}
                  >
                    {category.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label>Team Color</Label>
              <div className="flex flex-wrap gap-2">
                {colorOptions.map((color) => (
                  <button
                    key={color}
                    type="button"
                    className={`w-8 h-8 rounded-full border-2 ${
                      newTeam.color === color ? "border-gray-900" : "border-gray-300"
                    } hover:scale-110`}
                    style={{ backgroundColor: color }}
                    onClick={() => setNewTeam({ ...newTeam, color })}
                  />
                ))}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsAddDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button onClick={handleAddTeam}>Create Team</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Team Dialog */}
      <Dialog
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
      >
        <DialogContent className="sm:max-w-[600px] bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-card-foreground">Edit Team Settings</DialogTitle>
            <DialogDescription>
              Update team information, categories, and team member assignments.
            </DialogDescription>
          </DialogHeader>

          {selectedTeam && (
            <Tabs
              defaultValue="general"
              className="space-y-4"
            >
              <TabsList className="bg-muted">
                <TabsTrigger value="general">General</TabsTrigger>
                <TabsTrigger value="members">Members</TabsTrigger>
                <TabsTrigger value="categories">Categories</TabsTrigger>
              </TabsList>

              <TabsContent
                value="general"
                className="space-y-4"
              >
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="team-name">Team Name</Label>
                    <Input
                      id="team-name"
                      value={selectedTeam.name}
                      onChange={(e) => setSelectedTeam({ ...selectedTeam, name: e.target.value })}
                      className="bg-background border-border"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="team-description">Description</Label>
                    <Input
                      id="team-description"
                      value={selectedTeam.description}
                      onChange={(e) =>
                        setSelectedTeam({ ...selectedTeam, description: e.target.value })
                      }
                      className="bg-background border-border"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Team Color</Label>
                    <div className="flex flex-wrap gap-2">
                      {colorOptions.map((color) => (
                        <button
                          key={color}
                          type="button"
                          className={`w-8 h-8 rounded-full border-2 ${
                            selectedTeam.color === color ? "border-gray-900" : "border-gray-300"
                          } hover:scale-110`}
                          style={{ backgroundColor: color }}
                          onClick={() => setSelectedTeam({ ...selectedTeam, color })}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent
                value="members"
                className="space-y-4"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-medium text-foreground">Team Members</h4>
                    <Button
                      size="sm"
                      onClick={() => {
                        setSelectedTeam(selectedTeam);
                        setIsAddMemberDialogOpen(true);
                      }}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Member
                    </Button>
                  </div>

                  {memberErrors.length > 0 && (
                    <Alert variant="destructive">
                      <AlertTriangle className="h-4 w-4" />
                      <AlertDescription>
                        <ul className="list-disc list-inside space-y-1">
                          {memberErrors.map((error, index) => (
                            <li key={index}>{error}</li>
                          ))}
                        </ul>
                      </AlertDescription>
                    </Alert>
                  )}

                  <div className="space-y-2">
                    {loadingMembers ? (
                      <div className="text-sm text-muted-foreground">Loading members...</div>
                    ) : teamMembers.length === 0 ? (
                      <div className="text-sm text-muted-foreground">
                        No members to display. Click &quot;Add Member&quot; to invite team members.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {teamMembers.map((member) => (
                          <div
                            key={member.id}
                            className="flex items-center justify-between p-2 bg-muted/50 rounded-md"
                          >
                            <div className="flex items-center space-x-2">
                              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                                <span className="text-xs font-medium">
                                  {(member.firstName?.[0] || member.email[0]).toUpperCase()}
                                </span>
                              </div>
                              <div>
                                <div className="text-sm font-medium">
                                  {member.firstName && member.lastName
                                    ? `${member.firstName} ${member.lastName}`
                                    : member.email}
                                </div>
                                <div className="text-xs text-muted-foreground">{member.email}</div>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Select
                                value={memberRoles[member.id] || TeamRole.Member}
                                onValueChange={(value: TeamRole) =>
                                  handleUpdateMemberRole(member.id, value)
                                }
                              >
                                <SelectTrigger className="w-24 h-8 text-xs bg-background border-border">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="bg-popover border-border">
                                  <SelectItem value={TeamRole.Member}>Member</SelectItem>
                                  <SelectItem value={TeamRole.Manager}>Manager</SelectItem>
                                </SelectContent>
                              </Select>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                                onClick={() => handleRemoveMember(member.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Add Member Form (hidden by default, would be shown in a dialog) */}
                  <div className="hidden space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="member-email">Member Email</Label>
                      <Input
                        id="member-email"
                        type="email"
                        placeholder="member@company.com"
                        className="bg-background border-border"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="member-role">Role</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Select role" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={TeamRole.Member}>Member</SelectItem>
                          <SelectItem value={TeamRole.Manager}>Manager</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <Button>Add Member</Button>
                  </div>
                </div>
              </TabsContent>

              <TabsContent
                value="categories"
                className="space-y-4"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-medium text-foreground">Team Categories</h4>
                    <p className="text-xs text-muted-foreground">
                      Select categories this team handles
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {categoryOptionsWithCounts.map((category) => {
                      const isSelected =
                        selectedTeam?.categoryIds.includes(category.value) || false;

                      return (
                        <div
                          key={category.value}
                          className="flex items-center space-x-2"
                        >
                          <Checkbox
                            id={`edit-category-${category.value}`}
                            checked={isSelected}
                            onCheckedChange={(checked: boolean) => {
                              if (!selectedTeam) return;

                              if (checked) {
                                setSelectedTeam({
                                  ...selectedTeam,
                                  categoryIds: [...selectedTeam.categoryIds, category.value],
                                });
                              } else {
                                setSelectedTeam({
                                  ...selectedTeam,
                                  categoryIds: selectedTeam.categoryIds.filter(
                                    (cat) => cat !== category.value,
                                  ),
                                });
                              }
                            }}
                          />
                          <Label
                            htmlFor={`edit-category-${category.value}`}
                            className="text-sm flex items-center space-x-2"
                          >
                            <div
                              className="w-3 h-3 rounded-full"
                              style={{ backgroundColor: category.color }}
                            />
                            <span>{category.label}</span>
                            <Badge
                              variant="outline"
                              className="text-xs"
                            >
                              {category.teamCount} teams
                            </Badge>
                          </Label>
                        </div>
                      );
                    })}
                  </div>

                  <div className="p-4 bg-muted/50 rounded-lg">
                    <h5 className="text-sm font-medium mb-2">Category Management</h5>
                    <p className="text-xs text-muted-foreground mb-2">
                      Categories help organize and route tickets to the right teams.
                    </p>
                    <div className="text-xs text-muted-foreground">
                      • Teams can handle multiple categories • Categories can be assigned to
                      multiple teams • Changes take effect immediately for new tickets
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsEditDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button onClick={handleSaveTeam}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Member Dialog */}
      <Dialog
        open={isAddMemberDialogOpen}
        onOpenChange={setIsAddMemberDialogOpen}
      >
        <DialogContent className="sm:max-w-[425px] bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-card-foreground">Add Team Member</DialogTitle>
            <DialogDescription>
              Invite a new member to {selectedTeam?.name || "this team"}.
            </DialogDescription>
          </DialogHeader>

          {memberErrors.length > 0 && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <ul className="list-disc list-inside space-y-1">
                  {memberErrors.map((error, index) => (
                    <li key={index}>{error}</li>
                  ))}
                </ul>
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="member-email">Email Address</Label>
              <Input
                id="member-email"
                type="email"
                value={newMember.email}
                onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
                placeholder="member@company.com"
                className="bg-background border-border"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="member-role">Role</Label>
              <Select
                value={newMember.role}
                onValueChange={(value: TeamRole) => setNewMember({ ...newMember, role: value })}
              >
                <SelectTrigger className="bg-background border-border">
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  <SelectItem value={TeamRole.Member}>Member</SelectItem>
                  <SelectItem value={TeamRole.Manager}>Manager</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsAddMemberDialogOpen(false);
                setNewMember({ email: "", role: TeamRole.Member });
                setMemberErrors([]);
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleAddMember}>Add Member</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add CSS for animations */}
      <style
        jsx
        global
      >{`
        .team-card {
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }

        .team-card:hover {
          background-color: hsl(var(--accent) / 0.1);
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
          transform: translateY(-4px);
          transition: transform 0.2s ease, background-color 0.2s ease, box-shadow 0.2s ease;
        }

        .team-card:hover .team-color-dot {
          transform: scale(1.2);
          transition: transform 0.2s ease;
        }

        .team-card:hover .team-icon {
          color: var(--foreground);
          transition: color 0.2s ease;
        }

        .team-card:hover .team-avatar {
          transform: scale(1.05);
          transition: transform 0.2s ease;
        }

        .team-card:hover .team-badge {
          transform: translateY(-1px);
          transition: transform 0.2s ease;
        }
      `}</style>
    </div>
  );
}
