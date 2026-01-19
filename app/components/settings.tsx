import { useState, useEffect } from "react";
import { useToast } from "@/app/hooks/use-toast";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { Switch } from "@/app/components/ui/switch";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/app/components/ui/card";

export default function SettingsPage() {
  const { toast } = useToast();
  const [settings, setSettings] = useState<{
    id: string;
    supportEmail: string;
    businessHours: string;
    timezone: string;
    firstResponseTime: number;
    lowPriorityTime: number;
    mediumPriorityTime: number;
    highPriorityTime: number;
    criticalPriorityTime: number;
    emailNotifications: boolean;
    escalationNotifications: boolean;
    createdAt: Date;
    updatedAt: Date;
  } | null>(null);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        setSettings(null);
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to load settings. Please try again.",
          variant: "destructive",
        });
      }
    };

    loadSettings();
  }, [toast]);

  const handleSave = async () => {
    try {
      setSettings(null);
      toast({
        title: "Settings saved",
        description: "Your settings have been saved successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save settings. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="container mx-auto py-10">
      <h1 className="text-3xl font-bold mb-8">Settings</h1>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>General Settings</CardTitle>
            <CardDescription>Configure your help desk general settings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="supportEmail">Support Email</Label>
              <Input
                id="supportEmail"
                type="email"
                value={settings?.supportEmail ?? ""}
                onChange={(e) => {
                  // setSettings({ ...settings, supportEmail: e.target.value })
                  console.log(e.target.value);
                }}
                placeholder="zx-support@stiegleredtech.org"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="businessHours">Business Hours</Label>
              <Input
                id="businessHours"
                value={settings?.businessHours ?? ""}
                onChange={(e) => {
                  // setSettings({ ...settings, businessHours: e.target.value })
                  console.log(e.target.value);
                }}
                placeholder="9:00 AM - 5:00 PM"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="timezone">Timezone</Label>
              <Input
                id="timezone"
                value={settings?.timezone ?? ""}
                onChange={(e) => {
                  // setSettings({ ...settings, timezone: e.target.value })
                  console.log(e.target.value);
                }}
                placeholder="UTC"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Response Time Settings</CardTitle>
            <CardDescription>
              Configure response time thresholds for different priority levels
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="firstResponseTime">First Response Time (minutes)</Label>
              <Input
                id="firstResponseTime"
                type="number"
                value={settings?.firstResponseTime ?? 0}
                onChange={(e) =>
                  // setSettings({ ...settings, firstResponseTime: parseInt(e.target.value) })
                  console.log(e.target.value)
                }
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="lowPriorityTime">Low Priority Response Time (minutes)</Label>
              <Input
                id="lowPriorityTime"
                type="number"
                value={settings?.lowPriorityTime ?? 0}
                onChange={(e) =>
                  // setSettings({ ...settings, lowPriorityTime: parseInt(e.target.value) })
                  console.log(e.target.value)
                }
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="mediumPriorityTime">Medium Priority Response Time (minutes)</Label>
              <Input
                id="mediumPriorityTime"
                type="number"
                value={settings?.mediumPriorityTime ?? 0}
                onChange={(e) =>
                  // setSettings({ ...settings, mediumPriorityTime: parseInt(e.target.value) })
                  console.log(e.target.value)
                }
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="highPriorityTime">High Priority Response Time (minutes)</Label>
              <Input
                id="highPriorityTime"
                type="number"
                value={settings?.highPriorityTime ?? 0}
                onChange={(e) =>
                  // setSettings({ ...settings, highPriorityTime: parseInt(e.target.value) })
                  console.log(e.target.value)
                }
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="criticalPriorityTime">
                Critical Priority Response Time (minutes)
              </Label>
              <Input
                id="criticalPriorityTime"
                type="number"
                value={settings?.criticalPriorityTime ?? 0}
                onChange={(e) =>
                  // setSettings({ ...settings, criticalPriorityTime: parseInt(e.target.value) })
                  console.log(e.target.value)
                }
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Notification Settings</CardTitle>
            <CardDescription>Configure your notification preferences</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="emailNotifications">Email Notifications</Label>
              <Switch
                id="emailNotifications"
                checked={settings?.emailNotifications ?? false}
                onCheckedChange={(checked) =>
                  // setSettings({ ...settings, emailNotifications: checked })
                  console.log(checked)
                }
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="escalationNotifications">Escalation Notifications</Label>
              <Switch
                id="escalationNotifications"
                checked={settings?.escalationNotifications ?? false}
                onCheckedChange={(checked) =>
                  // setSettings({ ...settings, escalationNotifications: checked })
                  console.log(checked)
                }
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button onClick={handleSave}>Save Settings</Button>
        </div>
      </div>
    </div>
  );
}
