import { z } from "zod";
import { Result, makeError } from "@/src/entities/schemas";

export type ApiResponse<T> = {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: string;
  statusCode: number;
};

export function createApiResponse<T>(result: Result<T>, statusCode = 200): Response {
  const response: ApiResponse<T> = {
    success: result.success,
    timestamp: new Date().toISOString(),
    statusCode,
  };

  if (result.success) {
    response.data = result.data;
  } else {
    response.error = result.error;
    // Map entities errors to appropriate HTTP status codes
    statusCode = getErrorStatusCode(result.error);
  }

  return Response.json(response, { status: statusCode });
}

export function handleValidationError(error: z.ZodError): Response {
  const response: ApiResponse<never> = {
    success: false,
    error: `Validation failed: ${error.errors.map((e) => e.message).join(", ")}`,
    timestamp: new Date().toISOString(),
    statusCode: 400,
  };
  return Response.json(response, { status: 400 });
}

export function handleUnexpectedError(error: unknown): Response {
  console.error("Unexpected error:", error);
  const response: ApiResponse<never> = {
    success: false,
    error: "Internal server error",
    timestamp: new Date().toISOString(),
    statusCode: 500,
  };
  return Response.json(response, { status: 500 });
}

function getErrorStatusCode(error: string): number {
  if (error.includes("not found")) return 404;
  if (error.includes("unauthorized") || error.includes("Unauthorized")) return 401;
  if (error.includes("forbidden") || error.includes("Forbidden")) return 403;
  if (error.includes("validation") || error.includes("invalid")) return 400;
  return 500;
}
