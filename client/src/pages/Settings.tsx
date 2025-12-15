import MobileLayout from "@/components/MobileLayout";
import { Bell, MapPin, Moon, Globe, ChevronRight, Shield, User, Clock } from "lucide-react";
import { Switch } from "@/components/ui/switch";

export default function Settings() {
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

            <div className="p-4 flex items-center justify-between border-b border-white/5">
                <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400">
                        <MapPin className="h-5 w-5" />
                    </div>
                    <div className="flex flex-col">
                         <span className="text-sm font-medium text-white">Home Location</span>
                         <span className="text-xs text-muted-foreground">42 Residence Ave</span>
                    </div>
                   
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </div>

            <div className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-yellow-500/10 text-yellow-400">
                        <Bell className="h-5 w-5" />
                    </div>
                    <span className="text-sm font-medium text-white">Notifications</span>
                </div>
                <Switch />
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
                        <span className="text-xs text-muted-foreground">Arrive 10 min early</span>
                    </div>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </div>
          </div>
        </section>
      </div>
    </MobileLayout>
  );
}
