import MobileLayout from "@/components/MobileLayout";
import TaskCard from "@/components/TaskCard";
import EmptyState from "@/components/EmptyState";
import CreateTaskDialog from "@/components/CreateTaskDialog";
import TaskDetailDialog from "@/components/TaskDetailDialog";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useState } from "react";
import { Task } from "@shared/schema";

export default function Home() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  
  const { data: allTasks = [], isLoading } = useQuery({
    queryKey: ["tasks"],
    queryFn: api.tasks.getAll,
  });

  const tasks = allTasks.filter((t: Task) => t.status === "pending");

  return (
    <MobileLayout onFabClick={() => setIsCreateDialogOpen(true)}>
      <header className="mb-8 pt-4">
        <h1 className="text-3xl font-bold text-white font-display tracking-tight">
          Good Morning,
          <span className="block text-primary">Ready for today?</span>
        </h1>
        <p className="text-muted-foreground mt-2 text-sm">
          {tasks.length > 0 ? `You have ${tasks.length} upcoming appointment${tasks.length !== 1 ? 's' : ''}.` : "No upcoming appointments"}
        </p>
      </header>

      <div className="space-y-2">
        {isLoading ? (
          <div className="text-center text-muted-foreground py-8">Loading tasks...</div>
        ) : tasks.length === 0 ? (
          <EmptyState
            message="No tasks yet – add your first reminder."
            actionText="Add Task"
            onAction={() => setIsCreateDialogOpen(true)}
          />
        ) : (
          <>
            <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4 pl-1">Upcoming</h2>
            {tasks.map((task: Task) => (
              <TaskCard 
                key={task.id} 
                task={task} 
                onClick={() => setSelectedTask(task)}
              />
            ))}
          </>
        )}
      </div>

      <CreateTaskDialog 
        open={isCreateDialogOpen} 
        onOpenChange={setIsCreateDialogOpen}
      />

      <TaskDetailDialog
        task={selectedTask}
        open={!!selectedTask}
        onOpenChange={(open) => !open && setSelectedTask(null)}
      />
    </MobileLayout>
  );
}
