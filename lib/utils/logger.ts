/**
 * Production logger utility with automatic data sanitization
 */

import { maskSensitiveData, sanitizeLogMessage, type SensitiveDataFields } from "./data-security";

export type LogLevel = "debug" | "info" | "warn" | "error";

export interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  context?: Record<string, any>;
  userId?: string;
  ticketId?: string;
  sessionId?: string;
}

/**
 * Secure logger that automatically masks sensitive data
 */
export class SecureLogger {
  private isProduction = process.env.NODE_ENV === "production";

  /**
   * Log an info message with optional context data
   */
  info(message: string, context?: SensitiveDataFields): void {
    this.log("info", message, context);
  }

  /**
   * Log a warning message with optional context data
   */
  warn(message: string, context?: SensitiveDataFields): void {
    this.log("warn", message, context);
  }

  /**
   * Log an error message with optional context data
   */
  error(message: string, context?: SensitiveDataFields): void {
    this.log("error", message, context);
  }

  /**
   * Log a debug message (only in development)
   */
  debug(message: string, context?: SensitiveDataFields): void {
    if (!this.isProduction) {
      this.log("debug", message, context);
    }
  }

  /**
   * Log user activity with automatic masking
   */
  logUserActivity(
    userId: string,
    action: string,
    details?: SensitiveDataFields,
    ticketId?: string,
  ): void {
    const context = {
      userId,
      action,
      ticketId,
      ...details,
    };

    this.log("info", `User activity: ${action}`, context);
  }

  /**
   * Log security events with high attention to data protection
   */
  logSecurityEvent(
    event: string,
    severity: "low" | "medium" | "high" | "critical",
    details?: SensitiveDataFields,
  ): void {
    const context = {
      securityEvent: event,
      severity,
      ...details,
    };

    const logLevel = severity === "critical" || severity === "high" ? "error" : "warn";
    this.log(logLevel, `Security Event: ${event}`, context);
  }

  /**
   * Core logging method with automatic sanitization
   */
  private log(level: LogLevel, message: string, context?: SensitiveDataFields): void {
    const entry: LogEntry = {
      level,
      message: sanitizeLogMessage(message),
      timestamp: new Date().toISOString(),
    };

    // Mask sensitive data in context
    if (context) {
      entry.context = maskSensitiveData(context, {
        preserveEmailentities: true, // Keep email entitiess for help desk context
        showLastDigits: 4,
      });
    }

    // In production, send to external logging service
    if (this.isProduction) {
      this.sendToExternalLogger(entry);
    } else {
      // In development, log to console with formatting
      this.logToConsole(entry);
    }
  }

  /**
   * Send logs to external service in production
   */
  private sendToExternalLogger(entry: LogEntry): void {
    // TODO: Implement integration with external logging service
    // (DataDog, CloudWatch, Sentry, etc.)
    console.log(JSON.stringify(entry));
  }

  /**
   * Format and log to console in development
   */
  private logToConsole(entry: LogEntry): void {
    const timestamp = new Date(entry.timestamp).toLocaleTimeString();
    const levelColors = {
      debug: "\x1b[36m", // Cyan
      info: "\x1b[32m", // Green
      warn: "\x1b[33m", // Yellow
      error: "\x1b[31m", // Red
    };
    const reset = "\x1b[0m";
    const color = levelColors[entry.level];

    console.log(`${color}[${entry.level.toUpperCase()}]${reset} ${timestamp} - ${entry.message}`);

    if (entry.context) {
      console.log("Context:", JSON.stringify(entry.context, null, 2));
    }
  }
}

// Export a singleton instance
export const logger = new SecureLogger();
