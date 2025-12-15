import MobileLayout from "@/components/MobileLayout";
import TaskCard from "@/components/TaskCard";
import EmptyState from "@/components/EmptyState";
import TaskDetailDialog from "@/components/TaskDetailDialog";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useState } from "react";
import { Task } from "@shared/schema";

export default function History() {
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const { data: allTasks = [], isLoading } = useQuery({
    queryKey: ["tasks"],
    queryFn: api.tasks.getAll,
  });

  const tasks = allTasks.filter((t: Task) => t.status !== "pending");

  return (
    <MobileLayout>
      <header className="mb-6 pt-4">
        <h1 className="text-2xl font-bold text-white font-display">History</h1>
        <p className="text-sm text-muted-foreground">Past 30 days</p>
      </header>

      <div className="space-y-2">
        {isLoading ? (
          <div className="text-center text-muted-foreground py-8">Loading history...</div>
        ) : tasks.length === 0 ? (
          <EmptyState message="No completed tasks yet. Your task history will appear here." />
        ) : (
          tasks.map((task: Task) => (
            <TaskCard 
              key={task.id} 
              task={task} 
              onClick={() => setSelectedTask(task)}
            />
          ))
        )}
      </div>

      <TaskDetailDialog
        task={selectedTask}
        open={!!selectedTask}
        onOpenChange={(open) => !open && setSelectedTask(null)}
      />
    </MobileLayout>
  );
}
