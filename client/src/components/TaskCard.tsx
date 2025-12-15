import { Task } from "@shared/schema";
import { Clock, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

interface TaskCardProps {
  task: Task;
  onClick?: () => void;
}

export default function TaskCard({ task, onClick }: TaskCardProps) {
  const isLate = task.status === "late";
  const isCompleted = task.status === "completed";

  const formatDate = (date: Date | string) => {
    const d = typeof date === "string" ? new Date(date) : date;
    return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  };

  return (
    <div 
      onClick={onClick}
      className={cn(
        "group relative overflow-hidden rounded-2xl p-5 mb-4 transition-all duration-300 active:scale-[0.98]",
        "bg-card/40 backdrop-blur-md border border-white/5 hover:bg-card/60",
        isLate && "border-l-4 border-l-red-500",
        isCompleted && "border-l-4 border-l-green-500",
        !isLate && !isCompleted && "border-l-4 border-l-primary"
      )}
      data-testid={`card-task-${task.id}`}
    >
      <div className="flex justify-between items-start mb-2">
        <div>
          <h3 className="text-lg font-bold font-display text-white group-hover:text-primary transition-colors">
            {task.title}
          </h3>
          <p className="text-sm text-muted-foreground flex items-center gap-1.5 mt-1">
            <Clock className="h-3.5 w-3.5" />
            {formatDate(task.date)} • {task.time}
          </p>
        </div>
        
        {task.status === "pending" && task.travelTime && (
          <div className="flex flex-col items-end">
            <span className="text-xs font-semibold text-accent bg-accent/10 px-2 py-1 rounded-full">
              {task.travelTime} away
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 mt-3 text-sm text-gray-300">
        <MapPin className="h-4 w-4 text-primary shrink-0" />
        <span className="truncate">{task.location}</span>
      </div>

      {task.notes && (
        <div className="mt-3 text-xs text-muted-foreground bg-black/20 p-2 rounded-lg truncate">
          "{task.notes}"
        </div>
      )}

      {/* Decorative gradient glow */}
      <div className="absolute -top-10 -right-10 w-24 h-24 bg-primary/10 rounded-full blur-2xl group-hover:bg-primary/20 transition-all" />
    </div>
  );
}
