"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/components/ui/select";
import { Separator } from "@/app/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/app/components/ui/tabs";
import { Switch } from "@/app/components/ui/switch";
import { Lock } from "lucide-react";
import { useToast } from "@/app/hooks/use-toast";
import { SystemHealth } from "@/app/components/system-health";

interface UserSettings {
  timezone: string;
  emailNotifications: boolean;
  escalationNotifications: boolean;
}

interface GlobalSettings {
  supportEmail: string;
  businessHours: string;
  firstResponseTime: number;
  lowPriorityTime: number;
  mediumPriorityTime: number;
  highPriorityTime: number;
  criticalPriorityTime: number;
  assignmentStrategy: string;
}

export default function SettingsPage() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [userSettings, setUserSettings] = useState<UserSettings>({
    timezone: "America/New_York",
    emailNotifications: true,
    escalationNotifications: true,
  });

  const [globalSettings] = useState<GlobalSettings>({
    supportEmail: "zx-support@stiegleredtech.org",
    businessHours: "9:00 AM - 5:00 PM (Monday - Friday)",
    firstResponseTime: 15, // minutes
    lowPriorityTime: 24, // hours
    mediumPriorityTime: 8, // hours
    highPriorityTime: 4, // hours
    criticalPriorityTime: 1, // hours
    assignmentStrategy: "Manual",
  });

  useEffect(() => {
    const fetchUserSettings = async () => {
      try {
        // TODO: Implement /api/settings/user endpoint when backend is ready
        // For now, use default user settings
        setIsLoading(false);
      } catch (error) {
        console.error("Error fetching user settings:", error);
        toast({
          title: "Error",
          description: "Failed to load user settings. Using default values.",
          variant: "destructive",
        });
        setIsLoading(false);
      }
    };

    fetchUserSettings();
  }, [toast]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // TODO: Implement actual API call to /api/settings/user when backend is ready
      await new Promise((resolve) => setTimeout(resolve, 1000));

      toast({
        title: "Success",
        description: "User preferences saved successfully",
      });
    } catch (error) {
      console.error("Error saving user settings:", error);
      toast({
        title: "Error",
        description: "Failed to save user preferences",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 bg-background text-foreground">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Settings</h1>
        <p className="text-muted-foreground">Manage your helpdesk settings and preferences.</p>
      </div>

      <Tabs
        defaultValue="preferences"
        className="space-y-4"
      >
        <TabsList className="bg-muted">
          <TabsTrigger value="preferences">User Preferences</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="global">Global Settings</TabsTrigger>
          <TabsTrigger value="health">System Health</TabsTrigger>
        </TabsList>

        <TabsContent
          value="preferences"
          className="space-y-6"
        >
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-card-foreground">User Preferences</CardTitle>
              <CardDescription>Configure your personal settings and preferences</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label
                  htmlFor="timezone"
                  className="text-card-foreground"
                >
                  Your Timezone
                </Label>
                <Select
                  value={userSettings.timezone}
                  onValueChange={(value) => setUserSettings({ ...userSettings, timezone: value })}
                >
                  <SelectTrigger className="bg-background border-border">
                    <SelectValue placeholder="Select your timezone" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="America/Los_Angeles">Pacific Time (PT)</SelectItem>
                    <SelectItem value="America/Denver">Mountain Time (MT)</SelectItem>
                    <SelectItem value="America/Chicago">Central Time (CT)</SelectItem>
                    <SelectItem value="America/New_York">Eastern Time (ET)</SelectItem>
                    <SelectItem value="Europe/London">GMT (London)</SelectItem>
                    <SelectItem value="Europe/Paris">CET (Paris)</SelectItem>
                    <SelectItem value="Asia/Tokyo">JST (Tokyo)</SelectItem>
                    <SelectItem value="Australia/Sydney">AEDT (Sydney)</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  This affects how dates and times are displayed for you
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button
              onClick={handleSave}
              disabled={isSaving}
            >
              {isSaving ? "Saving..." : "Save Preferences"}
            </Button>
          </div>
        </TabsContent>

        <TabsContent
          value="notifications"
          className="space-y-6"
        >
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-card-foreground">Notification Settings</CardTitle>
              <CardDescription>Configure how you receive notifications</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-card-foreground">Email Notifications</Label>
                  <p className="text-sm text-muted-foreground">Receive notifications via email</p>
                </div>
                <Switch
                  checked={userSettings.emailNotifications}
                  onCheckedChange={(checked) =>
                    setUserSettings({ ...userSettings, emailNotifications: checked })
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-card-foreground">Escalation Notifications</Label>
                  <p className="text-sm text-muted-foreground">
                    Get notified when tickets are escalated
                  </p>
                </div>
                <Switch
                  checked={userSettings.escalationNotifications}
                  onCheckedChange={(checked) =>
                    setUserSettings({ ...userSettings, escalationNotifications: checked })
                  }
                />
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button
              onClick={handleSave}
              disabled={isSaving}
            >
              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </TabsContent>

        <TabsContent
          value="global"
          className="space-y-6"
        >
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-card-foreground flex items-center gap-2">
                Global System Settings
                <Lock className="h-4 w-4 text-muted-foreground" />
              </CardTitle>
              <CardDescription>
                System-wide configuration managed by developers/super admins
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <Label className="text-card-foreground">Support Email</Label>
                  <Input
                    value={globalSettings.supportEmail}
                    disabled
                    className="opacity-60 cursor-not-allowed bg-muted"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-card-foreground">Business Hours</Label>
                  <Input
                    value={globalSettings.businessHours}
                    disabled
                    className="opacity-60 cursor-not-allowed bg-muted"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-card-foreground">Assignment Strategy</Label>
                  <Input
                    value={globalSettings.assignmentStrategy}
                    disabled
                    className="opacity-60 cursor-not-allowed bg-muted"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-card-foreground">First Response Time</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      value={globalSettings.firstResponseTime}
                      disabled
                      className="w-20 opacity-60 cursor-not-allowed bg-muted"
                    />
                    <span className="text-muted-foreground">minutes</span>
                  </div>
                </div>
              </div>

              <Separator className="bg-border" />

              <div className="space-y-4">
                <h4 className="font-medium text-card-foreground flex items-center gap-2">
                  SLA Resolution Times by Priority
                  <Lock className="h-3 w-3 text-muted-foreground" />
                </h4>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label className="text-card-foreground">Low Priority</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        value={globalSettings.lowPriorityTime}
                        disabled
                        className="w-20 opacity-60 cursor-not-allowed bg-muted"
                      />
                      <span className="text-muted-foreground">hours</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-card-foreground">Medium Priority</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        value={globalSettings.mediumPriorityTime}
                        disabled
                        className="w-20 opacity-60 cursor-not-allowed bg-muted"
                      />
                      <span className="text-muted-foreground">hours</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-card-foreground">High Priority</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        value={globalSettings.highPriorityTime}
                        disabled
                        className="w-20 opacity-60 cursor-not-allowed bg-muted"
                      />
                      <span className="text-muted-foreground">hours</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-card-foreground">Critical Priority</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        value={globalSettings.criticalPriorityTime}
                        disabled
                        className="w-20 opacity-60 cursor-not-allowed bg-muted"
                      />
                      <span className="text-muted-foreground">hours</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-muted/50 rounded-lg border">
                <p className="text-sm text-muted-foreground">
                  <Lock className="h-3 w-3 inline mr-1" />
                  These settings are configured globally in the system configuration and can only be
                  modified by developers or super administrators through the application config
                  files.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent
          value="health"
          className="space-y-6"
        >
          <SystemHealth />
        </TabsContent>
      </Tabs>
    </div>
  );
}
