// Sentry configuration (commented out for preview)
// Uncomment and configure when ready to use

// import * as Sentry from "@sentry/nextjs"

// Sentry.init({
//   dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
//   environment: process.env.NODE_ENV,
//   tracesSampleRate: 1.0,
//   debug: process.env.NODE_ENV === "development",
//
//   // Performance monitoring
//   integrations: [
//     new Sentry.BrowserTracing({
//       tracePropagationTargets: ["localhost", /^https:\/\/yourapp\.vercel\.app/],
//     }),
//   ],
//
//   // Error filtering
//   beforeSend(event, hint) {
//     // Filter out known non-critical errors
//     if (event.exception) {
//       const error = hint.originalException
//       if (error && error.message) {
//         // Skip network errors that are user-related
//         if (error.message.includes('NetworkError') ||
//             error.message.includes('Failed to fetch')) {
//           return null
//         }
//       }
//     }
//     return event
//   },
//
//   // Set user context
//   initialScope: {
//     tags: {
//       component: "helpdesk-system",
//     },
//   },
// })

// Helper functions for error reporting
export const captureTicketError = (
  error: Error,
  context: {
    ticketId?: string
    action: string
    userId?: string
    additionalData?: Record<string, any>
  },
) => {
  // Sentry.withScope((scope) => {
  //   scope.setTag("error_type", "ticket_operation")
  //   scope.setTag("action", context.action)
  //   if (context.ticketId) scope.setTag("ticket_id", context.ticketId)
  //   if (context.userId) scope.setUser({ id: context.userId })
  //   if (context.additionalData) scope.setExtra("additional_data", context.additionalData)
  //   Sentry.captureException(error)
  // })

  // Fallback logging for development
  console.error("Ticket Error:", {
    error: error.message,
    stack: error.stack,
    context,
  })
}

export const captureUserAction = (action: string, data?: Record<string, any>) => {
  // Sentry.addBreadcrumb({
  //   message: action,
  //   category: "user_action",
  //   data,
  //   level: "info"
  // })

  // Fallback logging
  console.log("User Action:", action, data)
}
