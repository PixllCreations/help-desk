export interface Logger {
  info(message: string, context?: Record<string, unknown>): void;
  warn(message: string, context?: Record<string, unknown>): void;
  error(message: string, context?: Record<string, unknown>): void;
  debug(message: string, context?: Record<string, unknown>): void;
}

export class ConsoleLogger implements Logger {
  info(message: string, context?: Record<string, unknown>): void {
    console.log(message, context);
  }

  warn(message: string, context?: Record<string, unknown>): void {
    console.warn(message, context);
  }

  error(message: string, context?: Record<string, unknown>): void {
    console.error(message, context);
  }

  debug(message: string, context?: Record<string, unknown>): void {
    console.debug(message, context);
  }
}
