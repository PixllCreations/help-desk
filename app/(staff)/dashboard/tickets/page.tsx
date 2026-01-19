"use client";

import { Suspense, useState } from "react";
import { TicketsList } from "../../../components/TicketsList";
import { CreateTicketDialog } from "@/app/components/CreateTicketDialog";

export default function TicketsPage() {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleTicketCreated = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Tickets</h1>
        <p className="text-muted-foreground">Manage and track all support tickets in the system.</p>
      </div>

      <div className="w-fit">
        <CreateTicketDialog onTicketCreated={handleTicketCreated} />
      </div>

      <Suspense
        fallback={
          <div className="flex items-center justify-center h-[50vh]">
            <div className="flex items-center gap-2">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              <p>Loading tickets...</p>
            </div>
          </div>
        }
      >
        <TicketsList key={refreshKey} />
      </Suspense>
    </div>
  );
}
