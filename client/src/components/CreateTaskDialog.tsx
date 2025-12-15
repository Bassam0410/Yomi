import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { InsertTask } from "@shared/schema";
import { toast } from "sonner";
import { MapPin, Loader2, Navigation } from "lucide-react";

interface CreateTaskDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function CreateTaskDialog({ open, onOpenChange }: CreateTaskDialogProps) {
  const queryClient = useQueryClient();
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    date: "",
    time: "",
    location: "",
    notes: "",
  });

  const { data: places = [] } = useQuery({
    queryKey: ["places"],
    queryFn: api.places.getAll,
  });

  const createMutation = useMutation({
    mutationFn: (task: InsertTask) => api.tasks.create(task),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success("Task created successfully!");
      onOpenChange(false);
      setFormData({ title: "", date: "", time: "", location: "", notes: "" });
    },
    onError: () => {
      toast.error("Failed to create task");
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
        setFormData({ ...formData, location: `${latitude.toFixed(6)}, ${longitude.toFixed(6)}` });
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

  const handleSelectSavedPlace = (placeId: string) => {
    const place = places.find(p => p.id.toString() === placeId);
    if (place) {
      setFormData({ ...formData, location: place.address });
      toast.success(`Selected: ${place.name}`);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.date || !formData.time || !formData.location) {
      toast.error("Please fill in all required fields");
      return;
    }

    const taskData: InsertTask = {
      title: formData.title,
      date: new Date(formData.date + "T" + formData.time),
      time: formData.time,
      location: formData.location,
      notes: formData.notes || null,
      status: "pending",
      travelTime: null,
      distance: null,
      transportMode: null,
    };

    createMutation.mutate(taskData);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border border-white/10 text-foreground max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-display text-white">Create New Task</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Add an appointment or reminder with location details.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div>
            <Label htmlFor="title" className="text-sm text-muted-foreground">Title *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Dentist Appointment"
              className="mt-1 bg-background/50 border-white/10"
              data-testid="input-task-title"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="date" className="text-sm text-muted-foreground">Date *</Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="mt-1 bg-background/50 border-white/10"
                data-testid="input-task-date"
                required
              />
            </div>
            <div>
              <Label htmlFor="time" className="text-sm text-muted-foreground">Time *</Label>
              <Input
                id="time"
                type="time"
                value={formData.time}
                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                className="mt-1 bg-background/50 border-white/10"
                data-testid="input-task-time"
                required
              />
            </div>
          </div>

          {/* Location Section */}
          <div className="space-y-3">
            <Label className="text-sm text-muted-foreground">Location *</Label>
            
            {/* Quick Location Options */}
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleUseCurrentLocation}
                disabled={isGettingLocation}
                className="flex-1 text-xs"
                data-testid="button-use-current-location"
              >
                {isGettingLocation ? (
                  <Loader2 className="h-3 w-3 animate-spin mr-1" />
                ) : (
                  <Navigation className="h-3 w-3 mr-1" />
                )}
                Current Location
              </Button>
              
              {places.length > 0 && (
                <Select onValueChange={handleSelectSavedPlace}>
                  <SelectTrigger className="flex-1 text-xs bg-background/50 border-white/10" data-testid="select-saved-place">
                    <MapPin className="h-3 w-3 mr-1" />
                    <SelectValue placeholder="Saved Place" />
                  </SelectTrigger>
                  <SelectContent>
                    {places.map(place => (
                      <SelectItem key={place.id} value={place.id.toString()}>
                        {place.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            {/* Manual Location Input */}
            <Input
              id="location"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="Or enter address manually..."
              className="bg-background/50 border-white/10"
              data-testid="input-task-location"
              required
            />
          </div>

          <div>
            <Label htmlFor="notes" className="text-sm text-muted-foreground">Notes (Optional)</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Bring insurance card..."
              className="mt-1 bg-background/50 border-white/10 resize-none"
              rows={3}
              data-testid="input-task-notes"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
              data-testid="button-cancel-task"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-primary hover:bg-primary/90"
              disabled={createMutation.isPending}
              data-testid="button-create-task"
            >
              {createMutation.isPending ? "Creating..." : "Create Task"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
