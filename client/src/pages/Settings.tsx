import { useState, useEffect } from "react";
import MobileLayout from "@/components/MobileLayout";
import { Bell, MapPin, Globe, ChevronRight, Clock, Loader2, Navigation } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { toast } from "sonner";

export default function Settings() {
  const queryClient = useQueryClient();
  const [homeDialogOpen, setHomeDialogOpen] = useState(false);
  const [homeLocation, setHomeLocation] = useState("");
  const [isGettingLocation, setIsGettingLocation] = useState(false);

  const { data: settings, isLoading } = useQuery({
    queryKey: ["settings"],
    queryFn: api.settings.get,
  });

  useEffect(() => {
    if (settings?.homeLocation) {
      setHomeLocation(settings.homeLocation);
    }
  }, [settings]);

  const updateSettingsMutation = useMutation({
    mutationFn: api.settings.update,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings"] });
      toast.success("Settings updated!");
      setHomeDialogOpen(false);
    },
    onError: () => {
      toast.error("Failed to update settings");
    },
  });

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser");
      return;
    }

    setIsGettingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setHomeLocation(`${latitude.toFixed(6)}, ${longitude.toFixed(6)}`);
        setIsGettingLocation(false);
        toast.success("Location detected!");
      },
      (error) => {
        setIsGettingLocation(false);
        toast.error("Unable to get your location");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSaveHomeLocation = () => {
    updateSettingsMutation.mutate({ homeLocation });
  };

  if (isLoading) {
    return (
      <MobileLayout>
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </MobileLayout>
    );
  }

  return (
    <MobileLayout>
      <header className="mb-8 pt-4">
        <h1 className="text-2xl font-bold text-white font-display">Settings</h1>
      </header>

      <div className="space-y-8">
        {/* Profile Section */}
        <section>
             <div className="flex items-center gap-4 p-4 rounded-2xl bg-gradient-to-r from-primary/20 to-transparent border border-white/5 mb-6">
                <div className="h-12 w-12 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-lg">
                    YO
                </div>
                <div>
                    <h3 className="font-semibold text-white">Yomi User</h3>
                    <p className="text-xs text-muted-foreground">Free Plan</p>
                </div>
             </div>
        </section>

        {/* Preferences */}
        <section className="space-y-4">
          <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-wider pl-1">Preferences</h2>
          
          <div className="bg-card/30 rounded-2xl border border-white/5 overflow-hidden">
            <div className="p-4 flex items-center justify-between border-b border-white/5">
                <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
                        <Globe className="h-5 w-5" />
                    </div>
                    <span className="text-sm font-medium text-white">Language</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground text-sm">
                    English <ChevronRight className="h-4 w-4" />
                </div>
            </div>

            <button 
              onClick={() => setHomeDialogOpen(true)}
              className="w-full p-4 flex items-center justify-between border-b border-white/5 hover:bg-white/5 transition-colors"
              data-testid="button-edit-home"
            >
                <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400">
                        <MapPin className="h-5 w-5" />
                    </div>
                    <div className="flex flex-col text-left">
                         <span className="text-sm font-medium text-white">Home Location</span>
                         <span className="text-xs text-muted-foreground truncate max-w-[180px]">
                           {settings?.homeLocation || "Not set"}
                         </span>
                    </div>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </button>

            <div className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-yellow-500/10 text-yellow-400">
                        <Bell className="h-5 w-5" />
                    </div>
                    <span className="text-sm font-medium text-white">Notifications</span>
                </div>
                <Switch 
                  checked={settings?.notificationsEnabled === 1}
                  onCheckedChange={(checked) => {
                    updateSettingsMutation.mutate({ notificationsEnabled: checked ? 1 : 0 });
                  }}
                />
            </div>
          </div>
        </section>

        {/* Arrival Settings */}
        <section className="space-y-4">
          <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-wider pl-1">Travel Logic</h2>
          
          <div className="bg-card/30 rounded-2xl border border-white/5 overflow-hidden">
            <div className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-green-500/10 text-green-400">
                        <Clock className="h-5 w-5" />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-sm font-medium text-white">Early Arrival Buffer</span>
                        <span className="text-xs text-muted-foreground">
                          Arrive {settings?.earlyArrivalBuffer || 10} min early
                        </span>
                    </div>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </div>
          </div>
        </section>

        {/* Info */}
        <section className="text-center pt-8">
          <p className="text-xs text-muted-foreground">Yomi v1.0</p>
          <p className="text-xs text-muted-foreground mt-1">Smart Reminder App</p>
        </section>
      </div>

      {/* Home Location Dialog */}
      <Dialog open={homeDialogOpen} onOpenChange={setHomeDialogOpen}>
        <DialogContent className="bg-card border border-white/10 text-foreground max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-display text-white">Set Home Location</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Your home location is used to calculate travel time to appointments.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 mt-4">
            <div>
              <Label className="text-sm text-muted-foreground">Location (coordinates)</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  value={homeLocation}
                  onChange={(e) => setHomeLocation(e.target.value)}
                  placeholder="lat, lon (e.g., 51.5074, -0.1278)"
                  className="flex-1 bg-background/50 border-white/10"
                  data-testid="input-home-location"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={handleUseCurrentLocation}
                  disabled={isGettingLocation}
                  data-testid="button-detect-home"
                >
                  {isGettingLocation ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Navigation className="h-4 w-4" />
                  )}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Use the location button to auto-detect your current position
              </p>
            </div>

            <div className="flex gap-3 pt-2">
              <Button
                variant="outline"
                onClick={() => setHomeDialogOpen(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSaveHomeLocation}
                className="flex-1 bg-primary hover:bg-primary/90"
                disabled={updateSettingsMutation.isPending || !homeLocation}
                data-testid="button-save-home"
              >
                {updateSettingsMutation.isPending ? "Saving..." : "Save"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </MobileLayout>
  );
}
