"use client";

import { ErrorBoundary } from "@/app/components/error-boundary";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <ErrorBoundary
      error={error}
      resetAction={reset}
    />
  );
}
