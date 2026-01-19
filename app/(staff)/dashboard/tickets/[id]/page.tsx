import { Suspense } from "react";
import { TicketDetail } from "@/app/components/TicketDetail";

export default function TicketDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center h-[50vh]">
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            <p>Loading ticket details...</p>
          </div>
        </div>
      }
    >
      <TicketDetail />
    </Suspense>
  );
}
