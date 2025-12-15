import { useState } from "react";
import MobileLayout from "@/components/MobileLayout";
import PlaceCard from "@/components/PlaceCard";
import EmptyState from "@/components/EmptyState";
import CreatePlaceDialog from "@/components/CreatePlaceDialog";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Plus } from "lucide-react";

export default function SavedPlaces() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  
  const { data: places = [], isLoading } = useQuery({
    queryKey: ["places"],
    queryFn: api.places.getAll,
  });

  return (
    <MobileLayout>
      <header className="mb-6 pt-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-white font-display">Saved Places</h1>
        <button 
          onClick={() => setIsCreateDialogOpen(true)}
          className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-primary transition-colors"
          data-testid="button-add-place"
        >
            <Plus className="h-5 w-5" />
        </button>
      </header>

      <div className="space-y-1">
        {isLoading ? (
          <div className="text-center text-muted-foreground py-8">Loading places...</div>
        ) : places.length === 0 ? (
          <EmptyState 
            message="No saved places yet. Add frequently visited locations for quick access."
            actionText="Add Place"
            onAction={() => setIsCreateDialogOpen(true)}
          />
        ) : (
          places.map(place => (
            <PlaceCard key={place.id} place={place} />
          ))
        )}
      </div>

      <CreatePlaceDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
      />
    </MobileLayout>
  );
}
