import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { InsertTask } from "@shared/schema";
import { toast } from "sonner";

interface CreateTaskDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function CreateTaskDialog({ open, onOpenChange }: CreateTaskDialogProps) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    title: "",
    date: "",
    time: "",
    location: "",
    notes: "",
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
      <DialogContent className="bg-card border border-white/10 text-foreground max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-display text-white">Create New Task</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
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

          <div>
            <Label htmlFor="location" className="text-sm text-muted-foreground">Location *</Label>
            <Input
              id="location"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="123 Main St, City"
              className="mt-1 bg-background/50 border-white/10"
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
