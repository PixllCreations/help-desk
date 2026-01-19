"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "./ui/button";
import { AlertTriangle } from "lucide-react";

interface ErrorBoundaryProps {
  error: Error;
  resetAction: () => void;
}

export function ErrorBoundary({ error, resetAction }: ErrorBoundaryProps) {
  const router = useRouter();

  useEffect(() => {
    // Log the error to an error reporting service
    console.error("Error caught by boundary:", error);
  }, [error]);

  const handleBack = () => {
    router.back();
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] p-4">
      <div className="flex items-center gap-2 text-yellow-600 mb-4">
        <AlertTriangle className="h-5 w-5" />
        <h2 className="text-lg font-semibold">Something went wrong</h2>
      </div>
      <p className="text-muted-foreground text-center mb-6">
        {error.message || "An unexpected error occurred"}
      </p>
      <div className="flex gap-4">
        <Button
          variant="outline"
          onClick={handleBack}
        >
          Go Back
        </Button>
        <Button onClick={resetAction}>Try Again</Button>
      </div>
    </div>
  );
}
