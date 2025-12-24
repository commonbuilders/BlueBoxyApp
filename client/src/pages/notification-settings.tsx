import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { ArrowLeft, Bell, Moon, Clock, Loader2, BellRing, Volume2, VolumeX } from "lucide-react";

interface NotificationPreferences {
  notificationFrequency: 'low' | 'medium' | 'high';
  quietHoursStart: string;
  quietHoursEnd: string;
  notificationsEnabled: boolean;
}

interface PreferencesResponse {
  success: boolean;
  preferences: NotificationPreferences;
}

const FREQUENCY_OPTIONS = [
  { value: 'low', label: 'Low', description: 'Fewer reminders for more independence' },
  { value: 'medium', label: 'Medium', description: 'Balanced reminders throughout the day' },
  { value: 'high', label: 'High', description: 'More frequent connection reminders' },
];

const HOUR_OPTIONS = Array.from({ length: 24 }, (_, i) => ({
  value: `${i.toString().padStart(2, '0')}:00`,
  label: `${i === 0 ? '12' : i > 12 ? i - 12 : i}:00 ${i < 12 ? 'AM' : 'PM'}`
}));

export default function NotificationSettings() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [preferences, setPreferences] = useState<NotificationPreferences>({
    notificationFrequency: 'medium',
    quietHoursStart: '22:00',
    quietHoursEnd: '07:00',
    notificationsEnabled: true
  });

  const userId = localStorage.getItem("userId");

  const { data: savedPreferences, isLoading } = useQuery<PreferencesResponse>({
    queryKey: [`/api/notifications/preferences?userId=${userId}`],
    enabled: !!userId,
  });

  useEffect(() => {
    if (savedPreferences?.preferences) {
      setPreferences({
        notificationFrequency: savedPreferences.preferences.notificationFrequency || 'medium',
        quietHoursStart: savedPreferences.preferences.quietHoursStart || '22:00',
        quietHoursEnd: savedPreferences.preferences.quietHoursEnd || '07:00',
        notificationsEnabled: savedPreferences.preferences.notificationsEnabled ?? true
      });
    }
  }, [savedPreferences]);

  const updateMutation = useMutation({
    mutationFn: async (prefs: NotificationPreferences) => {
      return apiRequest('PUT', '/api/notifications/preferences', {
        userId: parseInt(userId || '0'),
        ...prefs
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/notifications/preferences?userId=${userId}`] });
      toast({
        title: "Settings saved",
        description: "Your notification preferences have been updated."
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save preferences. Please try again.",
        variant: "destructive"
      });
    }
  });

  const handleSave = () => {
    updateMutation.mutate(preferences);
  };

  const handleBack = () => {
    setLocation('/profile');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 pb-24">
      <div className="sticky top-0 z-50 backdrop-blur-md bg-slate-900/80 border-b border-white/10">
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleBack}
            className="text-white/70 hover:text-white hover:bg-white/10"
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-xl font-semibold text-white">Notification Settings</h1>
            <p className="text-sm text-white/60">Customize your relationship reminders</p>
          </div>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
        <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center">
                <Bell className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <CardTitle className="text-white">Push Notifications</CardTitle>
                <CardDescription className="text-white/60">
                  Enable or disable all notifications
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {preferences.notificationsEnabled ? (
                  <Volume2 className="w-5 h-5 text-green-400" />
                ) : (
                  <VolumeX className="w-5 h-5 text-white/40" />
                )}
                <Label htmlFor="notifications-enabled" className="text-white/80">
                  {preferences.notificationsEnabled ? 'Notifications On' : 'Notifications Off'}
                </Label>
              </div>
              <Switch
                id="notifications-enabled"
                checked={preferences.notificationsEnabled}
                onCheckedChange={(checked) => 
                  setPreferences(prev => ({ ...prev, notificationsEnabled: checked }))
                }
                data-testid="switch-notifications-enabled"
              />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                <BellRing className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <CardTitle className="text-white">Notification Frequency</CardTitle>
                <CardDescription className="text-white/60">
                  Based on your partner's personality type
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {FREQUENCY_OPTIONS.map((option) => (
              <div
                key={option.value}
                onClick={() => setPreferences(prev => ({ ...prev, notificationFrequency: option.value as 'low' | 'medium' | 'high' }))}
                className={`p-4 rounded-lg border cursor-pointer transition-all ${
                  preferences.notificationFrequency === option.value
                    ? 'border-purple-500 bg-purple-500/20'
                    : 'border-white/10 bg-white/5 hover:bg-white/10'
                }`}
                data-testid={`frequency-${option.value}`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium text-white">{option.label}</h3>
                    <p className="text-sm text-white/60">{option.description}</p>
                  </div>
                  <div className={`w-4 h-4 rounded-full border-2 ${
                    preferences.notificationFrequency === option.value
                      ? 'border-purple-500 bg-purple-500'
                      : 'border-white/30'
                  }`} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center">
                <Moon className="w-5 h-5 text-indigo-400" />
              </div>
              <div>
                <CardTitle className="text-white">Quiet Hours</CardTitle>
                <CardDescription className="text-white/60">
                  No notifications during these hours
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-white/70">Start Time</Label>
                <Select
                  value={preferences.quietHoursStart}
                  onValueChange={(value) => 
                    setPreferences(prev => ({ ...prev, quietHoursStart: value }))
                  }
                >
                  <SelectTrigger className="bg-white/5 border-white/20 text-white" data-testid="select-quiet-start">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-white/20">
                    {HOUR_OPTIONS.map((hour) => (
                      <SelectItem key={hour.value} value={hour.value} className="text-white hover:bg-white/10">
                        {hour.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-white/70">End Time</Label>
                <Select
                  value={preferences.quietHoursEnd}
                  onValueChange={(value) => 
                    setPreferences(prev => ({ ...prev, quietHoursEnd: value }))
                  }
                >
                  <SelectTrigger className="bg-white/5 border-white/20 text-white" data-testid="select-quiet-end">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-white/20">
                    {HOUR_OPTIONS.map((hour) => (
                      <SelectItem key={hour.value} value={hour.value} className="text-white hover:bg-white/10">
                        {hour.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <p className="text-sm text-white/50">
              <Clock className="w-4 h-4 inline mr-1" />
              Currently set: {preferences.quietHoursStart} to {preferences.quietHoursEnd}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 border-purple-500/30 backdrop-blur-sm">
          <CardContent className="pt-6">
            <div className="text-center space-y-2">
              <h3 className="font-semibold text-white">How It Works</h3>
              <p className="text-sm text-white/70">
                BlueBoxy sends personalized reminders based on your partner's personality type. 
                Each notification is timed to help you connect at the perfect moment - 
                whether it's a morning message, an afternoon check-in, or a romantic evening suggestion.
              </p>
            </div>
          </CardContent>
        </Card>

        <Button
          onClick={handleSave}
          disabled={updateMutation.isPending}
          className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white py-6 rounded-xl font-semibold"
          data-testid="button-save"
        >
          {updateMutation.isPending ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            'Save Settings'
          )}
        </Button>
      </div>
    </div>
  );
}
