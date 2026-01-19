"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/app/components/ui/button";
import { Settings } from "lucide-react";

export function TeamsHeader() {
  const router = useRouter();

  return (
    <div className="flex items-center justify-between mb-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Teams</h1>
        <p className="text-muted-foreground">Manage your support teams and their settings.</p>
      </div>
      <div className="flex gap-2">
        <Button
          variant="outline"
          onClick={() => router.push("/dashboard/articles/categories")}
        >
          <Settings className="mr-2 h-4 w-4" />
          Categories
        </Button>
      </div>
    </div>
  );
}
