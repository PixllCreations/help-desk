import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { type Logger } from "@/src/infrastructure/logger";

export class HttpError extends Error {
  constructor(public readonly statusCode: number, message: string, public readonly code?: string) {
    super(message);
    this.name = "HttpError";
  }
}

export const errorHandler = (logger: Logger) => {
  return async (error: Error, req: NextRequest) => {
    logger.error("Error handling request", {
      error: {
        name: error.name,
        message: error.message,
        stack: error.stack,
      },
      request: {
        method: req.method,
        url: req.url,
        headers: Object.fromEntries(req.headers),
      },
    });

    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: "Validation failed",
          details: error.errors,
          timestamp: new Date().toISOString(),
        },
        { status: 400 },
      );
    }

    if (error instanceof HttpError) {
      return NextResponse.json(
        {
          success: false,
          error: error.message,
          code: error.code,
          timestamp: new Date().toISOString(),
        },
        { status: error.statusCode },
      );
    }

    // Default error response
    return NextResponse.json(
      {
        success: false,
        error: "Internal server error",
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    );
  };
};
