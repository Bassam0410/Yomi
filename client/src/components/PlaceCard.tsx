import { SavedPlace } from "@/lib/mockData";
import { Home, Briefcase, MapPin, MoreHorizontal } from "lucide-react";

interface PlaceCardProps {
  place: SavedPlace;
  onClick?: () => void;
}

export default function PlaceCard({ place, onClick }: PlaceCardProps) {
  const getIcon = () => {
    switch (place.type) {
      case "home": return <Home className="h-5 w-5 text-accent" />;
      case "work": return <Briefcase className="h-5 w-5 text-blue-400" />;
      default: return <MapPin className="h-5 w-5 text-primary" />;
    }
  };

  return (
    <div 
      onClick={onClick}
      className="flex items-center justify-between p-4 mb-3 rounded-xl bg-card/40 border border-white/5 backdrop-blur-md active:bg-card/60 transition-all"
      data-testid={`card-place-${place.id}`}
    >
      <div className="flex items-center gap-4">
        <div className="h-10 w-10 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
          {getIcon()}
        </div>
        <div>
          <h4 className="font-semibold text-white">{place.name}</h4>
          <p className="text-xs text-muted-foreground truncate max-w-[200px]">{place.address}</p>
        </div>
      </div>
      <button className="text-muted-foreground hover:text-white p-2">
        <MoreHorizontal className="h-5 w-5" />
      </button>
    </div>
  );
}
