import MobileLayout from "@/components/MobileLayout";
import TaskCard from "@/components/TaskCard";
import { MOCK_TASKS } from "@/lib/mockData";
import { useState } from "react";

export default function Home() {
  const [tasks] = useState(MOCK_TASKS.filter(t => t.status === "pending"));

  return (
    <MobileLayout>
      <header className="mb-8 pt-4">
        <h1 className="text-3xl font-bold text-white font-display tracking-tight">
          Good Morning,
          <span className="block text-primary">Ready for today?</span>
        </h1>
        <p className="text-muted-foreground mt-2 text-sm">You have {tasks.length} upcoming appointments.</p>
      </header>

      <div className="space-y-2">
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4 pl-1">Upcoming</h2>
        {tasks.map(task => (
          <TaskCard key={task.id} task={task} />
        ))}
      </div>
    </MobileLayout>
  );
}
