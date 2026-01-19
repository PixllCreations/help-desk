"use client";

import { useState, useEffect } from "react";

interface TeamPerformanceData {
  name: string;
  resolved: number;
  total: number;
  rate: number;
}

interface UseTeamPerformanceReturn {
  isLoading: boolean;
  teamPerformance: TeamPerformanceData[];
  error: string | null;
}

export function useTeamPerformance(): UseTeamPerformanceReturn {
  const [isLoading, setIsLoading] = useState(true);
  const [teamPerformance, setTeamPerformance] = useState<TeamPerformanceData[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchTeamPerformance() {
      try {
        setIsLoading(true);
        setError(null);

        const response = await fetch("/api/teams/performance");
        if (!response.ok) {
          throw new Error("Failed to fetch team performance data");
        }

        const data = await response.json();
        setTeamPerformance(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load team performance");
        setTeamPerformance([]);
      } finally {
        setIsLoading(false);
      }
    }

    fetchTeamPerformance();
  }, []);

  return {
    isLoading,
    teamPerformance,
    error,
  };
}