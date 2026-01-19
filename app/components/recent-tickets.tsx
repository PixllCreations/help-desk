import { Suspense } from "react";
import { RecentTicketsClient } from "./recent-tickets-client";

export function RecentTickets() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center h-[50vh]">
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            <p>Loading recent tickets...</p>
          </div>
        </div>
      }
    >
      <RecentTicketsClient />
    </Suspense>
  );
}
