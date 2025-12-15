import MobileLayout from "@/components/MobileLayout";
import PlaceCard from "@/components/PlaceCard";
import { MOCK_PLACES } from "@/lib/mockData";
import { Plus } from "lucide-react";

export default function SavedPlaces() {
  return (
    <MobileLayout>
      <header className="mb-6 pt-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-white font-display">Saved Places</h1>
        <button className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-primary transition-colors">
            <Plus className="h-5 w-5" />
        </button>
      </header>

      <div className="space-y-1">
        {MOCK_PLACES.map(place => (
          <PlaceCard key={place.id} place={place} />
        ))}
      </div>
    </MobileLayout>
  );
}
