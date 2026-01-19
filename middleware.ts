import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// In-memory store for rate limiting
const rateLimit = new Map<string, { count: number; resetTime: number }>();

// Rate limit configuration
const RATE_LIMIT = {
  MAX_REQUESTS: 100, // Maximum requests per window
  WINDOW_MS: 60_000, // Window size in milliseconds (1 minute)
};

// Helper to get client IP
function getIP(request: NextRequest) {
  const xff = request.headers.get("x-forwarded-for");
  return xff ? xff.split(",")[0] : "127.0.0.1";
}

// Create route matcher for public routes
const publicRoutes = createRouteMatcher([
  "/",
  "/api/health",
  "/api/metrics",
  "/api/cron/gmail-watch",
  "/api/gmail/webhooks(.*)",
  "/portal(.*)",
]);

// Export the middleware
export default clerkMiddleware(async (auth, request) => {
  const requestId = crypto.randomUUID();
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-request-id", requestId);

  try {
    // Apply rate limiting for API routes
    if (request.nextUrl.pathname.startsWith("/api")) {
      const ip = getIP(request);
      const key = `${ip}:${request.nextUrl.pathname}`;
      const now = Date.now();

      const current = rateLimit.get(key) ?? { count: 0, resetTime: now + RATE_LIMIT.WINDOW_MS };

      // Reset if window has expired
      if (now > current.resetTime) {
        current.count = 0;
        current.resetTime = now + RATE_LIMIT.WINDOW_MS;
      }

      current.count++;
      rateLimit.set(key, current);

      // Add rate limit headers
      requestHeaders.set("X-RateLimit-Limit", RATE_LIMIT.MAX_REQUESTS.toString());
      requestHeaders.set(
        "X-RateLimit-Remaining",
        Math.max(0, RATE_LIMIT.MAX_REQUESTS - current.count).toString(),
      );
      requestHeaders.set("X-RateLimit-Reset", current.resetTime.toString());

      // Return 429 if rate limit exceeded
      if (current.count > RATE_LIMIT.MAX_REQUESTS) {
        console.warn("Rate limit exceeded", {
          requestId,
          ip,
          path: request.nextUrl.pathname,
        });

        return new NextResponse(
          JSON.stringify({
            error: "Too Many Requests",
            message: "Rate limit exceeded. Please try again later.",
          }),
          {
            status: 429,
            headers: {
              "Content-Type": "application/json",
              ...Object.fromEntries(requestHeaders),
            },
          },
        );
      }
    }

    // Log request
    console.info("Incoming request", {
      requestId,
      method: request.method,
      path: request.nextUrl.pathname,
      query: Object.fromEntries(request.nextUrl.searchParams),
      userAgent: request.headers.get("user-agent"),
    });

    // Skip auth for public routes
    if (publicRoutes(request)) {
      const response = NextResponse.next({
        request: {
          headers: requestHeaders,
        },
      });

      // Log response
      console.info("Request processed", {
        requestId,
        status: response.status,
      });

      return response;
    }

    // Protect all other routes
    auth.protect();

    const response = NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });

    // Log response
    console.info("Request processed", {
      requestId,
      status: response.status,
    });

    return response;
  } catch (error) {
    // Log error
    console.error("Middleware error", {
      requestId,
      error: error instanceof Error ? error.message : "Unknown error",
      path: request.nextUrl.pathname,
    });

    // Return 500 for unhandled errors
    return new NextResponse(
      JSON.stringify({
        error: "Internal Server Error",
        message: "An unexpected error occurred",
      }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
          ...Object.fromEntries(requestHeaders),
        },
      },
    );
  }
});

// Configure middleware matcher
export const config = {
  matcher: [
    // Skip Next.js internals and all static files
    "/((?!.*\\..*|_next).*)",
    // Match all API routes
    "/(api|trpc)(.*)",
  ],
};
