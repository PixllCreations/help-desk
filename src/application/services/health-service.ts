export interface ServiceHealth {
  status: "healthy" | "unhealthy" | "unknown";
  error?: string | null;
  details?: Record<string, unknown>;
}

export interface SystemHealth {
  status: "healthy" | "unhealthy";
  timestamp: string;
  responseTime: string;
  services: {
    database: ServiceHealth;
    authentication: ServiceHealth;
    server: ServiceHealth;
    [key: string]: ServiceHealth;
  };
  version: string;
  environment: string;
}

export interface HealthService {
  checkDatabaseHealth(): Promise<ServiceHealth>;
  checkAuthenticationHealth(): Promise<ServiceHealth>;
  checkServerHealth(): Promise<ServiceHealth>;
  checkCustomService(serviceName: string): Promise<ServiceHealth>;
}
