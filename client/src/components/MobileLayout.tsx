import { Link, useLocation } from "wouter";
import { Home, MapPin, Clock, Settings, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import bgPattern from "@assets/generated_images/subtle_dark_modern_geometric_background_pattern.png";

interface MobileLayoutProps {
  children: React.ReactNode;
  onFabClick?: () => void;
}

export default function MobileLayout({ children, onFabClick }: MobileLayoutProps) {
  const [location] = useLocation();

  const navItems = [
    { icon: Home, label: "Home", path: "/" },
    { icon: MapPin, label: "Places", path: "/places" },
    { icon: Clock, label: "History", path: "/history" },
    { icon: Settings, label: "Settings", path: "/settings" },
  ];

  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col items-center">
        {/* Background Overlay Texture */}
        <div 
          className="fixed inset-0 opacity-10 pointer-events-none z-0 mix-blend-overlay"
          style={{ backgroundImage: `url(${bgPattern})`, backgroundSize: 'cover' }}
        />

      <div className="w-full max-w-md flex-1 flex flex-col relative z-10 h-full min-h-screen bg-background/30 backdrop-blur-sm shadow-2xl">
        <main className="flex-1 overflow-y-auto pb-24 px-4 pt-6 no-scrollbar">
          {children}
        </main>

        {/* Floating Action Button (Only on Home) */}
        {location === "/" && onFabClick && (
          <button 
            onClick={onFabClick}
            className="absolute bottom-24 right-6 h-14 w-14 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center hover:bg-primary/90 hover:scale-105 transition-all duration-200 z-20"
            data-testid="fab-add-task"
          >
            <Plus className="h-8 w-8" />
          </button>
        )}

        {/* Bottom Tab Bar */}
        <nav className="fixed bottom-0 left-0 right-0 z-50 flex justify-center w-full">
            <div className="w-full max-w-md bg-card/80 backdrop-blur-xl border-t border-white/10 pb-safe pt-2 px-6 shadow-2xl safe-area-bottom">
            <ul className="flex justify-between items-center h-16">
                {navItems.map((item) => {
                const isActive = location === item.path;
                return (
                    <li key={item.path}>
                    <Link href={item.path}>
                        <div 
                        className={cn(
                            "flex flex-col items-center gap-1 p-2 rounded-xl transition-all duration-200 cursor-pointer",
                            isActive 
                            ? "text-primary" 
                            : "text-muted-foreground hover:text-foreground"
                        )}
                        data-testid={`nav-${item.label.toLowerCase()}`}
                        >
                        <item.icon 
                            className={cn(
                            "h-6 w-6 transition-transform duration-200",
                            isActive && "scale-110 stroke-[2.5px]"
                            )} 
                        />
                        <span className="text-[10px] font-medium">{item.label}</span>
                        </div>
                    </Link>
                    </li>
                );
                })}
            </ul>
            </div>
        </nav>
      </div>
    </div>
  );
}
