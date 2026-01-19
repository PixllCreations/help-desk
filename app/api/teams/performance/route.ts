import { NextResponse } from "next/server";
import { getTeamPerformanceData } from "@/app/actions/teams/get-team-performance";

export async function GET() {
  try {
    const performanceData = await getTeamPerformanceData();
    return NextResponse.json(performanceData);
  } catch (error) {
    console.error("Error in team performance API:", error);
    return NextResponse.json(
      { error: "Failed to fetch team performance data" },
      { status: 500 }
    );
  }
}