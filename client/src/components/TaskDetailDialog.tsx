import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Task } from "@shared/schema";
import { Clock, MapPin, Navigation, Car, Footprints, Bus, CheckCircle, XCircle, Loader2 } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface TaskDetailDialogProps {
  task: Task | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function TaskDetailDialog({ task: initialTask, open, onOpenChange }: TaskDetailDialogProps) {
  const queryClient = useQueryClient();
  const [currentTask, setCurrentTask] = useState<Task | null>(initialTask);

  useEffect(() => {
    setCurrentTask(initialTask);
  }, [initialTask]);

  const { data: settings } = useQuery({
    queryKey: ["settings"],
    queryFn: api.settings.get,
  });

  const calculateTravelMutation = useMutation({
    mutationFn: async () => {
      if (!currentTask || !settings?.homeLocation) {
        throw new Error("Missing home location or task");
      }
      const response = await fetch(`/api/tasks/${currentTask.id}/calculate-travel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          origin: settings.homeLocation,
          destination: currentTask.location 
        }),
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to calculate travel");
      }
      return response.json();
    },
    onSuccess: (updatedTask) => {
      setCurrentTask(updatedTask);
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success("Travel time calculated!");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Could not calculate travel time");
    },
  });

  const markCompletedMutation = useMutation({
    mutationFn: async (status: string) => {
      if (!currentTask) return;
      return api.tasks.update(currentTask.id, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success("Task updated!");
      onOpenChange(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      if (!currentTask) return;
      return api.tasks.delete(currentTask.id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success("Task deleted");
      onOpenChange(false);
    },
  });

  if (!currentTask) return null;

  const formatDate = (date: Date | string) => {
    const d = typeof date === "string" ? new Date(date) : date;
    return d.toLocaleDateString(undefined, { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const getTransportIcon = (mode: string | null) => {
    switch (mode) {
      case "drive": return <Car className="h-4 w-4" />;
      case "walk": return <Footprints className="h-4 w-4" />;
      case "transit": return <Bus className="h-4 w-4" />;
      default: return <Navigation className="h-4 w-4" />;
    }
  };

  const isCoordinateFormat = (loc: string) => /^-?\d+\.?\d*,\s*-?\d+\.?\d*$/.test(loc.trim());

  const isLate = currentTask.status === "late";
  const isCompleted = currentTask.status === "completed";
  const isPending = currentTask.status === "pending";
  const canCalculateTravel = settings?.homeLocation && 
    isCoordinateFormat(settings.homeLocation) && 
    isCoordinateFormat(currentTask.location);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border border-white/10 text-foreground max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-display text-white flex items-center gap-2">
            {currentTask.title}
            {isCompleted && <CheckCircle className="h-5 w-5 text-green-500" />}
            {isLate && <XCircle className="h-5 w-5 text-red-500" />}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Task details and travel information
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 mt-4">
          {/* Date & Time */}
          <div className="flex items-center gap-3 p-3 rounded-xl bg-background/30">
            <div className="p-2 rounded-lg bg-primary/10 text-primary">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-white font-medium">{formatDate(currentTask.date)}</p>
              <p className="text-sm text-muted-foreground">at {currentTask.time}</p>
            </div>
          </div>

          {/* Location */}
          <div className="flex items-start gap-3 p-3 rounded-xl bg-background/30">
            <div className="p-2 rounded-lg bg-accent/10 text-accent">
              <MapPin className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <p className="text-white font-medium">Location</p>
              <p className="text-sm text-muted-foreground">{currentTask.location}</p>
            </div>
          </div>

          {/* Travel Info */}
          {(currentTask.travelTime || currentTask.distance) ? (
            <div className="p-4 rounded-xl bg-gradient-to-r from-primary/10 to-accent/10 border border-white/5">
              <div className="flex items-center gap-2 mb-3">
                {getTransportIcon(currentTask.transportMode)}
                <span className="text-sm font-medium text-white">Travel Estimate</span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {currentTask.travelTime && (
                  <div>
                    <p className="text-2xl font-bold text-primary">{currentTask.travelTime}</p>
                    <p className="text-xs text-muted-foreground">Travel Time</p>
                  </div>
                )}
                {currentTask.distance && (
                  <div>
                    <p className="text-2xl font-bold text-accent">{currentTask.distance}</p>
                    <p className="text-xs text-muted-foreground">Distance</p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-background/30 border border-dashed border-white/10">
              {!canCalculateTravel ? (
                <p className="text-sm text-muted-foreground text-center">
                  {!settings?.homeLocation 
                    ? "Set your home location in Settings first"
                    : "Both home and task locations need to be coordinates (use 'Current Location' button when adding)"}
                </p>
              ) : (
                <>
                  <p className="text-sm text-muted-foreground text-center mb-3">
                    Calculate travel time from your home
                  </p>
                  <Button
                    onClick={() => calculateTravelMutation.mutate()}
                    disabled={calculateTravelMutation.isPending}
                    className="w-full"
                    variant="outline"
                    data-testid="button-calculate-travel"
                  >
                    {calculateTravelMutation.isPending ? (
                      <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Calculating...</>
                    ) : (
                      <><Navigation className="h-4 w-4 mr-2" /> Calculate Travel Time</>
                    )}
                  </Button>
                </>
              )}
            </div>
          )}

          {/* Notes */}
          {currentTask.notes && (
            <div className="p-4 rounded-xl bg-background/30">
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Notes</p>
              <p className="text-sm text-white whitespace-pre-wrap">{currentTask.notes}</p>
            </div>
          )}

          {/* Status Badge */}
          <div className="flex items-center justify-center">
            <span className={cn(
              "px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider",
              isPending && "bg-primary/20 text-primary",
              isCompleted && "bg-green-500/20 text-green-400",
              isLate && "bg-red-500/20 text-red-400"
            )}>
              {currentTask.status}
            </span>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            {isPending && (
              <>
                <Button
                  onClick={() => markCompletedMutation.mutate("completed")}
                  className="flex-1 bg-green-600 hover:bg-green-700"
                  disabled={markCompletedMutation.isPending}
                  data-testid="button-mark-completed"
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Complete
                </Button>
                <Button
                  onClick={() => deleteMutation.mutate()}
                  variant="destructive"
                  className="flex-1"
                  disabled={deleteMutation.isPending}
                  data-testid="button-delete-task"
                >
                  Delete
                </Button>
              </>
            )}
            {!isPending && (
              <Button
                onClick={() => onOpenChange(false)}
                variant="outline"
                className="flex-1"
              >
                Close
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
