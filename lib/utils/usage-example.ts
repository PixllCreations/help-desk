/**
 * Usage examples for the data security utilities in the help desk system
 */

import { logger, maskSensitiveData } from "./index";

// Example 1: Logging user authentication events
export function logUserLogin(
  userId: string,
  email: string,
  ipAddress: string,
  sessionToken: string,
) {
  logger.logUserActivity(userId, "login", {
    email,
    ipAddress,
    sessionToken,
  });
}

// Example 2: Logging ticket creation with sensitive customer data
export function logTicketCreation(
  ticketId: string,
  customerData: {
    email: string;
    phoneNumber?: string;
    description: string;
  },
) {
  logger.info("Ticket created", {
    ticketId,
    customerEmail: customerData.email,
    customerPhone: customerData.phoneNumber,
    // Description might contain sensitive info, so we mask it
    description:
      customerData.description.length > 100
        ? customerData.description.substring(0, 100) + "..."
        : customerData.description,
  });
}

// Example 3: Logging security events
export function logFailedLoginAttempt(email: string, ipAddress: string, reason: string) {
  logger.logSecurityEvent("failed_login", "medium", {
    email,
    ipAddress,
    reason,
    timestamp: new Date().toISOString(),
  });
}

// Example 4: Masking data before storing in database logs
export function createAuditLog(action: string, userId: string, data: any) {
  const maskedData = maskSensitiveData(data, {
    preserveEmailentities: true, // Keep email entitiess for help desk context
    showLastDigits: 4,
  });

  return {
    action,
    userId,
    data: maskedData,
    timestamp: new Date().toISOString(),
  };
}

// Example 5: Safe error logging
export function logApiError(endpoint: string, error: Error, requestData?: any) {
  const context: any = {
    endpoint,
    errorMessage: error.message,
    stack: error.stack,
  };

  if (requestData) {
    context.requestData = maskSensitiveData(requestData);
  }

  logger.error(`API Error: ${endpoint}`, context);
}
