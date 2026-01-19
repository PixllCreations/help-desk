"use client";

import { useState, useEffect, useCallback, ReactNode } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import {
  RefreshCw,
  CheckCircle,
  XCircle,
  AlertCircle,
  Database,
  Shield,
  Server,
  Mail,
} from "lucide-react";
import { useToast } from "@/app/hooks/use-toast";

interface ServiceHealth {
  status: "healthy" | "unhealthy" | "unknown";
  error?: string | null;
  details?: Record<string, unknown>;
}

interface SystemHealth {
  status: "healthy" | "unhealthy";
  timestamp: string;
  responseTime: string;
  services: {
    database: ServiceHealth;
    authentication: ServiceHealth;
    server: ServiceHealth;
    gmail: ServiceHealth;
  };
  version: string;
  environment: string;
}

const ServiceIcon = ({ serviceName }: { serviceName: string }) => {
  switch (serviceName) {
    case "database":
      return <Database className="h-4 w-4" />;
    case "authentication":
      return <Shield className="h-4 w-4" />;
    case "server":
      return <Server className="h-4 w-4" />;
    case "gmail":
      return <Mail className="h-4 w-4" />;
    default:
      return <AlertCircle className="h-4 w-4" />;
  }
};

const StatusIcon = ({ status }: { status: string }) => {
  switch (status) {
    case "healthy":
      return <CheckCircle className="h-4 w-4 text-green-500" />;
    case "unhealthy":
      return <XCircle className="h-4 w-4 text-red-500" />;
    default:
      return <AlertCircle className="h-4 w-4 text-yellow-500" />;
  }
};

const StatusBadge = ({ status }: { status: string }) => {
  const variants = {
    healthy: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
    unhealthy: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
    unknown: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
  };

  return (
    <Badge
      className={`capitalize ${variants[status as keyof typeof variants] || variants.unknown}`}
    >
      {status}
    </Badge>
  );
};

const formatServiceName = (name: string) => {
  return name.charAt(0).toUpperCase() + name.slice(1);
};

export function SystemHealth() {
  const { toast } = useToast();
  const [healthData, setHealthData] = useState<SystemHealth | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchHealthData = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }

    try {
      const response = await fetch("/api/health");
      const data = await response.json();

      if (data.success && data.data) {
        setHealthData(data.data);
      } else {
        throw new Error(data.error || "Health check failed");
      }
    } catch (error) {
      console.error("Error fetching health data:", error);
      toast({
        title: "Error",
        description: "Failed to fetch system health data",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchHealthData();
  }, [fetchHealthData]);

  const renderServiceDetails = (serviceName: string, service: ServiceHealth): ReactNode => {
    if (!service.details) return null;

    const details = service.details;

    switch (serviceName) {
      case "server":
        return (
          <div className="text-xs text-muted-foreground mt-2 space-y-1">
            {details.uptime ? <div>Uptime: {String(details.uptime)}</div> : null}
            {details.memory && typeof details.memory === "object" ? (
              <div>
                Memory: RSS {String((details.memory as any).rss)}, Heap{" "}
                {String((details.memory as any).heapUsed)}/
                {String((details.memory as any).heapTotal)}
              </div>
            ) : null}
          </div>
        );
      case "gmail":
        return (
          <div className="text-xs text-muted-foreground mt-2 space-y-1">
            <div>Watch Active: {details.watchActive ? "Yes" : "No"}</div>
            <div>API Connectivity: {String(details.apiConnectivity)}</div>
            {details.watchExpiresAt ? (
              <div>Watch Expires: {new Date(String(details.watchExpiresAt)).toLocaleString()}</div>
            ) : null}
            {details.timeUntilExpiry ? (
              <div>Time Until Expiry: {String(details.timeUntilExpiry)}</div>
            ) : null}
          </div>
        );
      case "database":
        return (
          <div className="text-xs text-muted-foreground mt-2">
            Connection: {String(details.connection)}
          </div>
        );
      case "authentication":
        return (
          <div className="text-xs text-muted-foreground mt-2">
            Provider: {String(details.provider)}
          </div>
        );
      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Server className="h-5 w-5" />
            System Health
          </CardTitle>
          <CardDescription>Current system status and service health</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <RefreshCw className="h-6 w-6 animate-spin" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!healthData) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Server className="h-5 w-5" />
            System Health
          </CardTitle>
          <CardDescription>Current system status and service health</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">Failed to load health data</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Server className="h-5 w-5" />
              System Health
            </CardTitle>
            <CardDescription>Current system status and service health</CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchHealthData(true)}
            disabled={isRefreshing}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Overall Status */}
        <div className="flex items-center justify-between p-4 rounded-lg border">
          <div className="flex items-center gap-3">
            <StatusIcon status={healthData.status} />
            <div>
              <div className="font-medium">Overall System Status</div>
              <div className="text-sm text-muted-foreground">
                Last checked: {new Date(healthData.timestamp).toLocaleString()}
              </div>
            </div>
          </div>
          <div className="text-right">
            <StatusBadge status={healthData.status} />
            <div className="text-sm text-muted-foreground mt-1">
              Response: {healthData.responseTime}
            </div>
          </div>
        </div>

        {/* Individual Services */}
        <div className="space-y-3">
          <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">
            Services
          </h4>
          <div className="grid gap-3">
            {Object.entries(healthData.services).map(([serviceName, service]) => (
              <div
                key={serviceName}
                className="flex items-start justify-between p-3 rounded-lg border"
              >
                <div className="flex items-start gap-3 flex-1">
                  <ServiceIcon serviceName={serviceName} />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{formatServiceName(serviceName)}</span>
                      <StatusIcon status={service.status} />
                    </div>
                    {service.error && (
                      <div className="text-sm text-red-600 dark:text-red-400 mt-1">
                        {service.error}
                      </div>
                    )}
                    {renderServiceDetails(serviceName, service)}
                  </div>
                </div>
                <StatusBadge status={service.status} />
              </div>
            ))}
          </div>
        </div>

        {/* System Info */}
        <div className="pt-4 border-t space-y-2">
          <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">
            System Information
          </h4>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Version:</span>
              <span className="ml-2 font-mono">{healthData.version}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Environment:</span>
              <span className="ml-2 font-mono capitalize">{healthData.environment}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
