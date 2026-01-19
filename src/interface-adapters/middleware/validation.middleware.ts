import { z } from "zod";
import { NextRequest, NextResponse } from "next/server";

// Extend NextRequest to include validated data
declare module "next/server" {
  interface NextRequest {
    validated?: unknown;
  }
}

export const validateRequest = (schema: z.ZodTypeAny) => {
  return async (req: NextRequest) => {
    try {
      const result = await schema.safeParseAsync({
        body: await req.json().catch(() => ({})),
        query: Object.fromEntries(req.nextUrl.searchParams),
        params: req.nextUrl.pathname.split("/").filter(Boolean),
      });

      if (!result.success) {
        return NextResponse.json(
          {
            success: false,
            error: "Validation failed",
            details: result.error.errors,
            timestamp: new Date().toISOString(),
          },
          { status: 400 },
        );
      }

      // Create a new request with validated data
      const newUrl = new URL(req.url);
      for (const [key, value] of Object.entries(result.data.query)) {
        newUrl.searchParams.set(key, String(value));
      }

      const newReq = new NextRequest(newUrl, req);
      (newReq as any).validated = result.data;

      return newReq;
    } catch (error) {
      return NextResponse.json(
        {
          success: false,
          error: "Internal server error during validation",
          timestamp: new Date().toISOString(),
        },
        { status: 500 },
      );
    }
  };
};

export const validateBody = (schema: z.ZodTypeAny) => {
  return async (req: NextRequest) => {
    try {
      const body = await req.json().catch(() => ({}));
      const result = await schema.safeParseAsync(body);

      if (!result.success) {
        return NextResponse.json(
          {
            success: false,
            error: "Validation failed",
            details: result.error.errors,
            timestamp: new Date().toISOString(),
          },
          { status: 400 },
        );
      }

      // Create a new request with validated body
      const newReq = new NextRequest(req.nextUrl, req);
      (newReq as any).validated = result.data;

      return newReq;
    } catch (error) {
      return NextResponse.json(
        {
          success: false,
          error: "Internal server error during validation",
          timestamp: new Date().toISOString(),
        },
        { status: 500 },
      );
    }
  };
};

export const validateQuery = (schema: z.ZodTypeAny) => {
  return async (req: NextRequest) => {
    try {
      const query = Object.fromEntries(req.nextUrl.searchParams);
      const result = await schema.safeParseAsync(query);

      if (!result.success) {
        return NextResponse.json(
          {
            success: false,
            error: "Validation failed",
            details: result.error.errors,
            timestamp: new Date().toISOString(),
          },
          { status: 400 },
        );
      }

      // Create a new request with validated query
      const newUrl = new URL(req.url);
      for (const [key, value] of Object.entries(result.data)) {
        newUrl.searchParams.set(key, String(value));
      }

      const newReq = new NextRequest(newUrl, req);
      return newReq;
    } catch (error) {
      return NextResponse.json(
        {
          success: false,
          error: "Internal server error during validation",
          timestamp: new Date().toISOString(),
        },
        { status: 500 },
      );
    }
  };
};

export const validateParams = (schema: z.ZodTypeAny) => {
  return async (req: NextRequest) => {
    try {
      const params = req.nextUrl.pathname.split("/").filter(Boolean);
      const result = await schema.safeParseAsync(params);

      if (!result.success) {
        return NextResponse.json(
          {
            success: false,
            error: "Validation failed",
            details: result.error.errors,
            timestamp: new Date().toISOString(),
          },
          { status: 400 },
        );
      }

      // Create a new request with validated params
      const newReq = new NextRequest(req.nextUrl, req);
      (newReq as any).validated = result.data;

      return newReq;
    } catch (error) {
      return NextResponse.json(
        {
          success: false,
          error: "Internal server error during validation",
          timestamp: new Date().toISOString(),
        },
        { status: 500 },
      );
    }
  };
};
