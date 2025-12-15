import MobileLayout from "@/components/MobileLayout";
import TaskCard from "@/components/TaskCard";
import { MOCK_TASKS } from "@/lib/mockData";
import { useState } from "react";

export default function History() {
  const [tasks] = useState(MOCK_TASKS.filter(t => t.status !== "pending"));

  return (
    <MobileLayout>
      <header className="mb-6 pt-4">
        <h1 className="text-2xl font-bold text-white font-display">History</h1>
        <p className="text-sm text-muted-foreground">Past 30 days</p>
      </header>

      <div className="space-y-2">
        {tasks.map(task => (
          <TaskCard key={task.id} task={task} />
        ))}
      </div>
    </MobileLayout>
  );
}
