import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { InsertSavedPlace } from "@shared/schema";
import { toast } from "sonner";
import { MapPin, Loader2 } from "lucide-react";

interface CreatePlaceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function CreatePlaceDialog({ open, onOpenChange }: CreatePlaceDialogProps) {
  const queryClient = useQueryClient();
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    address: "",
    notes: "",
    type: "other",
  });

  const createMutation = useMutation({
    mutationFn: (place: InsertSavedPlace) => api.places.create(place),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["places"] });
      toast.success("Place saved successfully!");
      onOpenChange(false);
      setFormData({ name: "", address: "", notes: "", type: "other" });
    },
    onError: () => {
      toast.error("Failed to save place");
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
        setFormData({ ...formData, address: `${latitude.toFixed(6)}, ${longitude.toFixed(6)}` });
        setIsGettingLocation(false);
        toast.success("Location detected!");
      },
      (error) => {
        setIsGettingLocation(false);
        toast.error("Unable to get your location. Please enter manually.");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.address) {
      toast.error("Please fill in name and address");
      return;
    }

    const placeData: InsertSavedPlace = {
      name: formData.name,
      address: formData.address,
      notes: formData.notes || null,
      type: formData.type,
    };

    createMutation.mutate(placeData);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border border-white/10 text-foreground max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-display text-white">Add Saved Place</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Save a location for quick access when creating tasks.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div>
            <Label htmlFor="place-name" className="text-sm text-muted-foreground">Name *</Label>
            <Input
              id="place-name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Mom's House"
              className="mt-1 bg-background/50 border-white/10"
              data-testid="input-place-name"
              required
            />
          </div>

          <div>
            <Label htmlFor="place-type" className="text-sm text-muted-foreground">Type</Label>
            <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })}>
              <SelectTrigger className="mt-1 bg-background/50 border-white/10" data-testid="select-place-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="home">Home</SelectItem>
                <SelectItem value="work">Work</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="place-address" className="text-sm text-muted-foreground">Address *</Label>
            <div className="flex gap-2 mt-1">
              <Input
                id="place-address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="123 Main St, City"
                className="flex-1 bg-background/50 border-white/10"
                data-testid="input-place-address"
                required
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={handleUseCurrentLocation}
                disabled={isGettingLocation}
                className="shrink-0"
                data-testid="button-place-current-location"
              >
                {isGettingLocation ? <Loader2 className="h-4 w-4 animate-spin" /> : <MapPin className="h-4 w-4" />}
              </Button>
            </div>
          </div>

          <div>
            <Label htmlFor="place-notes" className="text-sm text-muted-foreground">Notes (Optional)</Label>
            <Textarea
              id="place-notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Ring the bell twice..."
              className="mt-1 bg-background/50 border-white/10 resize-none"
              rows={2}
              data-testid="input-place-notes"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
              data-testid="button-cancel-place"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-primary hover:bg-primary/90"
              disabled={createMutation.isPending}
              data-testid="button-create-place"
            >
              {createMutation.isPending ? "Saving..." : "Save Place"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
