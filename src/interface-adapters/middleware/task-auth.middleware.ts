import { NextRequest } from "next/server";
import { makeError } from "@/src/entities/schemas";
import { createApiResponse } from "@/src/interface-adapters/middleware/response.middleware";

export interface TaskAuthResult {
  authorized: boolean;
  response?: Response;
}

export async function authorizeTaskExecution(request: NextRequest): Promise<TaskAuthResult> {
  try {
    // Get the task secret from environment variable
    const taskSecret = process.env.TASK_SECRET;
    if (!taskSecret) {
      console.error("TASK_SECRET environment variable not set");
      return {
        authorized: false,
        response: createApiResponse(makeError("Task authorization not configured")),
      };
    }

    // Check the authorization header
    const authHeader = request.headers.get("authorization");
    if (!authHeader) {
      return {
        authorized: false,
        response: createApiResponse(makeError("Authorization header missing")),
      };
    }

    // Verify the secret
    const [scheme, token] = authHeader.split(" ");
    if (scheme !== "Bearer" || token !== taskSecret) {
      return {
        authorized: false,
        response: createApiResponse(makeError("Invalid task authorization")),
      };
    }

    return { authorized: true };
  } catch (error) {
    console.error("Error in task authorization:", error);
    return {
      authorized: false,
      response: createApiResponse(makeError("Task authorization failed")),
    };
  }
}
