import { Result } from "@/src/entities/schemas";
import { z } from "zod";

/**
 * Base Controller Response Types and Validation
 * Standardized response format for all controllers
 */
// Base response type without data
export type ControllerResponse<T = any> = {
  success: boolean;
  data?: T;
  error?: string;
  errorCode?: string;
  timestamp: string;
};

// Base schema for responses without data
export const BaseControllerResponseSchema = z.object({
  success: z.boolean(),
  error: z.string().optional(),
  errorCode: z.string().optional(),
  timestamp: z.string(),
});

// Function to create a response schema with specific data type
export const createResponseSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  BaseControllerResponseSchema.extend({
    data: dataSchema.optional(),
  });

// Validation helper
export const validateResponse = <T extends z.ZodTypeAny>(
  response: ControllerResponse<z.infer<T>>,
  dataSchema: T,
): Result<ControllerResponse<z.infer<T>>> => {
  const schema = createResponseSchema(dataSchema);
  const result = schema.safeParse(response);

  if (!result.success) {
    return {
      success: false,
      error: `Invalid controller response: ${result.error.message}`,
    };
  }

  return {
    success: true,
    data: result.data,
  };
};

/**
 * Base Controller Class
 * Provides common functionality for all controllers
 */
export abstract class BaseController {
  constructor() {}

  /**
   * Handle successful responses
   */
  protected success<T>(data: T): ControllerResponse<T> {
    return {
      success: true,
      data,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Handle error responses
   */
  protected error(
    message: string,
    errorCode?: string,
    context?: Record<string, any>,
  ): ControllerResponse {
    return {
      success: false,
      error: message,
      errorCode,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Handle entities errors with proper context
   */
  protected entitiesError(error: Error, context?: Record<string, any>): ControllerResponse {
    console.error("entities error in controller:", {
      message: error.message,
      stack: error.stack,
      context,
    });

    return {
      success: false,
      error: "An unexpected error occurred",
      errorCode: "INTERNAL_ERROR",
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Convert Result<T> to ControllerResponse<T>
   */
  protected fromResult<T>(result: Result<T>): ControllerResponse<T> {
    if (result.success) {
      return this.success(result.data);
    }

    console.error(result.error);
    return {
      success: false,
      error: result.error,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Validate required fields
   */
  protected validateRequired(
    fields: Record<string, any>,
    requiredFields: string[],
  ): ControllerResponse | null {
    const missingFields = requiredFields.filter(
      (field) => fields[field] === undefined || fields[field] === null || fields[field] === "",
    );

    if (missingFields.length > 0) {
      return this.error(
        `Missing required fields: ${missingFields.join(", ")}`,
        "VALIDATION_ERROR",
        {
          missingFields,
          providedFields: Object.keys(fields),
        },
      );
    }

    return null;
  }

  /**
   * Safe async execution with error handling
   */
  protected async execute<T>(
    operation: () => Promise<ControllerResponse<T> | T>,
    context?: Record<string, any>,
  ): Promise<ControllerResponse<T>> {
    try {
      const result = await operation();
      if (this.isControllerResponse(result)) {
        return result as ControllerResponse<T>;
      }
      return this.success(result as T);
    } catch (error) {
      return this.entitiesError(error as Error, context);
    }
  }

  private isControllerResponse(value: any): value is ControllerResponse<any> {
    return (
      typeof value === "object" && value !== null && "success" in value && "timestamp" in value
    );
  }
}
