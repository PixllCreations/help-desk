// "use client";

//TODO: Refactor to API routes
// import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
// import type { TeamDTO, CreateTeamDTO, UpdateTeamDTO } from "../../application/dtos/team-dtos";
// import { TicketCategory } from "@/src/entities/enums/ticket";

// // Mock API functions - replace with actual API calls
// const teamsApi = {
//   getTeams: async (): Promise<TeamDTO[]> => {
//     // Simulate API call
//     await new Promise((resolve) => setTimeout(resolve, 1000));
//     return [
//       {
//         id: "team-1",
//         name: "IT Support",
//         description: "General IT support and troubleshooting",
//         categories: [TicketCategory.Other],
//         color: "#3B82F6",
//         isActive: true,
//         memberCount: 8,
//         activeTickets: 23,
//         resolvedTickets: 142,
//         slaCompliance: 91.2,
//         createdAt: "2023-01-15T00:00:00Z",
//         updatedAt: "2023-05-20T00:00:00Z",
//       },
//       {
//         id: "team-2",
//         name: "Network Operations",
//         description: "Network infrastructure and connectivity issues",
//         categories: [TicketCategory.Discord],
//         color: "#10B981",
//         isActive: true,
//         memberCount: 5,
//         activeTickets: 12,
//         resolvedTickets: 84,
//         slaCompliance: 94.4,
//         createdAt: "2023-02-01T00:00:00Z",
//         updatedAt: "2023-05-18T00:00:00Z",
//       },
//       {
//         id: "team-3",
//         name: "Security Team",
//         description: "Information security and compliance",
//         categories: [TicketCategory.Esports],
//         color: "#EF4444",
//         isActive: true,
//         memberCount: 3,
//         activeTickets: 7,
//         resolvedTickets: 45,
//         slaCompliance: 98.1,
//         createdAt: "2023-03-10T00:00:00Z",
//         updatedAt: "2023-05-22T00:00:00Z",
//       },
//       {
//         id: "team-4",
//         name: "Hardware Support",
//         description: "Hardware procurement and maintenance",
//         categories: [TicketCategory.TheNotWork, TicketCategory.STEM],
//         color: "#F59E0B",
//         isActive: true,
//         memberCount: 4,
//         activeTickets: 18,
//         resolvedTickets: 67,
//         slaCompliance: 87.3,
//         createdAt: "2023-04-05T00:00:00Z",
//         updatedAt: "2023-05-15T00:00:00Z",
//       },
//     ];
//   },

//   getTeam: async (id: string): Promise<TeamDTO> => {
//     await new Promise((resolve) => setTimeout(resolve, 500));
//     const teams = await teamsApi.getTeams();
//     const team = teams.find((t) => t.id === id);
//     if (!team) throw new Error(`Team with id ${id} not found`);
//     return team;
//   },

//   createTeam: async (data: CreateTeamDTO): Promise<TeamDTO> => {
//     await new Promise((resolve) => setTimeout(resolve, 1000));
//     return {
//       id: `team-${Date.now()}`,
//       name: data.name,
//       description: data.description,
//       categories: data.categories,
//       color: data.color,
//       isActive: true,
//       memberCount: 0,
//       activeTickets: 0,
//       resolvedTickets: 0,
//       slaCompliance: 0,
//       createdAt: new Date().toISOString(),
//       updatedAt: new Date().toISOString(),
//     };
//   },

//   updateTeam: async (id: string, data: UpdateTeamDTO): Promise<TeamDTO> => {
//     await new Promise((resolve) => setTimeout(resolve, 800));
//     const team = await teamsApi.getTeam(id);
//     return {
//       ...team,
//       ...data,
//       updatedAt: new Date().toISOString(),
//     };
//   },

//   deleteTeam: async (id: string): Promise<void> => {
//     await new Promise((resolve) => setTimeout(resolve, 500));
//   },
// };

// export function useTeams() {
//   return useQuery({
//     queryKey: ["teams"],
//     queryFn: teamsApi.getTeams,
//     staleTime: 5 * 60 * 1000, // 5 minutes
//   });
// }

// export function useTeam(id: string) {
//   return useQuery({
//     queryKey: ["teams", id],
//     queryFn: () => teamsApi.getTeam(id),
//     enabled: !!id,
//     staleTime: 5 * 60 * 1000,
//   });
// }

// export function useCreateTeam() {
//   const queryClient = useQueryClient();

//   return useMutation({
//     mutationFn: teamsApi.createTeam,
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: ["teams"] });
//     },
//   });
// }

// export function useUpdateTeam() {
//   const queryClient = useQueryClient();

//   return useMutation({
//     mutationFn: ({ id, data }: { id: string; data: UpdateTeamDTO }) =>
//       teamsApi.updateTeam(id, data),
//     onSuccess: (_, { id }) => {
//       queryClient.invalidateQueries({ queryKey: ["teams"] });
//       queryClient.invalidateQueries({ queryKey: ["teams", id] });
//     },
//   });
// }

// export function useDeleteTeam() {
//   const queryClient = useQueryClient();

//   return useMutation({
//     mutationFn: teamsApi.deleteTeam,
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: ["teams"] });
//     },
//   });
// }
