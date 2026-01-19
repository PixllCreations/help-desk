/**
 * Data security utilities for masking sensitive information in logs and outputs
 */

export interface SensitiveDataFields {
  [key: string]: any;
  password?: string;
  sessionToken?: string;
  phoneNumber?: string;
  apiKey?: string;
  authToken?: string;
  email?: string;
  ipAddress?: string;
}

/**
 * Masks sensitive data for safe logging and display
 * @param data - Object containing potentially sensitive data
 * @param options - Configuration for masking behavior
 * @returns Object with sensitive fields masked
 */
export function maskSensitiveData(
  data: SensitiveDataFields,
  options: {
    preserveEmailentities?: boolean;
    showLastDigits?: number;
    maskChar?: string;
  } = {},
): SensitiveDataFields {
  const { preserveEmailentities = true, showLastDigits = 4, maskChar = "*" } = options;

  const masked = { ...data };

  // Always fully mask passwords
  if (masked.password !== undefined) {
    masked.password = masked.password ? maskChar.repeat(3) : maskChar.repeat(3);
  }

  // Mask session tokens and API keys
  if (masked.sessionToken) {
    masked.sessionToken = maskTokenString(masked.sessionToken, maskChar);
  }

  if (masked.apiKey) {
    masked.apiKey = maskTokenString(masked.apiKey, maskChar);
  }

  if (masked.authToken) {
    masked.authToken = maskTokenString(masked.authToken, maskChar);
  }

  // Mask phone numbers (show last 4 digits)
  if (masked.phoneNumber) {
    masked.phoneNumber = maskPhoneNumber(masked.phoneNumber, showLastDigits, maskChar);
  }

  // Mask email addresses (optionally preserve entities for help desk context)
  if (masked.email && !preserveEmailentities) {
    masked.email = maskEmail(masked.email, maskChar);
  }

  // Mask IP addresses (show first octet only)
  if (masked.ipAddress) {
    masked.ipAddress = maskIPAddress(masked.ipAddress, maskChar);
  }

  return masked;
}

/**
 * Masks token strings (API keys, session tokens, etc.)
 */
function maskTokenString(token: string, maskChar: string): string {
  if (token.length <= 8) {
    return maskChar.repeat(token.length);
  }

  // Show prefix and mask the rest
  const prefix = token.substring(0, 8);
  const remainingLength = token.length - 8;
  const masked = maskChar.repeat(remainingLength);
  return `${prefix}${masked}`;
}

/**
 * Masks phone numbers while preserving format
 */
function maskPhoneNumber(phone: string, showLastDigits: number, maskChar: string): string {
  const digitsOnly = phone.replace(/\D/g, "");
  if (digitsOnly.length < showLastDigits) {
    return maskChar.repeat(phone.length);
  }

  const lastDigits = digitsOnly.slice(-showLastDigits);
  const maskedDigits = maskChar.repeat(digitsOnly.length - showLastDigits);

  // Reconstruct with original formatting
  let result = phone;
  let digitIndex = 0;

  for (let i = 0; i < phone.length; i++) {
    if (/\d/.test(phone[i])) {
      if (digitIndex < digitsOnly.length - showLastDigits) {
        result = result.substring(0, i) + maskChar + result.substring(i + 1);
      }
      digitIndex++;
    }
  }

  return result;
}

/**
 * Masks email addresses
 */
function maskEmail(email: string, maskChar: string): string {
  const [localPart, entities] = email.split("@");
  if (!entities) return maskChar.repeat(email.length);

  if (localPart.length <= 2) {
    return maskChar.repeat(localPart.length) + "@" + entities;
  }

  const maskedLocal = localPart[0] + maskChar.repeat(localPart.length - 2) + localPart.slice(-1);
  return `${maskedLocal}@${entities}`;
}

/**
 * Masks IP addresses (show first octet only)
 */
function maskIPAddress(ip: string, maskChar: string): string {
  const parts = ip.split(".");
  if (parts.length !== 4) {
    return maskChar.repeat(ip.length);
  }

  return `${parts[0]}.${maskChar.repeat(3)}.${maskChar.repeat(3)}.${maskChar.repeat(3)}`;
}

/**
 * Masks sensitive data in log messages
 * @param message - Log message that may contain sensitive data
 * @returns Sanitized log message
 */
export function sanitizeLogMessage(message: string): string {
  let sanitized = message;

  // Mask common patterns in log messages
  const patterns = [
    { pattern: /password[=:]\s*["']?([^"'\s]+)["']?/gi, replacement: "password=***" },
    { pattern: /token[=:]\s*["']?([^"'\s]+)["']?/gi, replacement: "token=***" },
    { pattern: /key[=:]\s*["']?([^"'\s]+)["']?/gi, replacement: "key=***" },
    { pattern: /(\d{3})[.-](\d{3})[.-](\d{4})/g, replacement: "***-***-$3" }, // Phone
  ];

  patterns.forEach(({ pattern, replacement }) => {
    sanitized = sanitized.replace(pattern, replacement);
  });

  return sanitized;
}
