import { useState } from "react";
import { useSprints } from "@/hooks/use-sprints";
import { useTasks, useUpdateTask } from "@/hooks/use-tasks";
import { useBurndown } from "@/hooks/use-metrics";
import { Task } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { TaskCard } from "@/components/TaskCard";
import { TaskDialog } from "@/components/TaskDialog";
import { BurndownChart } from "@/components/BurndownChart";
import { Plus, LayoutGrid, LineChart } from "lucide-react";

export default function ActiveSprint() {
  const { data: sprints } = useSprints();
  const activeSprint = sprints?.find(s => s.status === "active");
  const { data: tasks } = useTasks(activeSprint?.id || 0);
  const { data: burndownData } = useBurndown(activeSprint?.id || 0);
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsDialogOpen(true);
  };

  const handleCreateTask = () => {
    setEditingTask(null);
    setIsDialogOpen(true);
  };

  if (!activeSprint) {
    return (
      <div className="p-8 flex flex-col items-center justify-center h-full text-center">
        <h2 className="text-2xl font-bold font-heading mb-2">No Active Sprint</h2>
        <p className="text-muted-foreground mb-6">Start a sprint from the backlog to track progress here.</p>
        <Button onClick={() => window.location.href = '/backlog'}>Go to Backlog</Button>
      </div>
    );
  }

  const columns = {
    todo: tasks?.filter(t => t.status === "todo") || [],
    in_progress: tasks?.filter(t => t.status === "in_progress") || [],
    review: tasks?.filter(t => t.status === "review") || [],
    done: tasks?.filter(t => t.status === "done") || [],
  };

  return (
    <div className="h-full flex flex-col p-6 overflow-hidden">
      <div className="flex items-center justify-between mb-6 shrink-0">
        <div>
          <h1 className="text-3xl font-bold font-heading">{activeSprint.name}</h1>
          <p className="text-muted-foreground text-sm mt-1">{activeSprint.goal}</p>
        </div>
        <div className="flex items-center gap-3">
          <Button onClick={handleCreateTask} className="shadow-lg shadow-primary/25">
            <Plus className="w-4 h-4 mr-2" /> Add Task
          </Button>
        </div>
      </div>

      <Tabs defaultValue="board" className="flex-1 flex flex-col overflow-hidden">
        <div className="flex items-center justify-between mb-4 shrink-0">
          <TabsList>
            <TabsTrigger value="board" className="flex items-center gap-2">
              <LayoutGrid className="w-4 h-4" /> Board
            </TabsTrigger>
            <TabsTrigger value="burndown" className="flex items-center gap-2">
              <LineChart className="w-4 h-4" /> Burndown
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="board" className="flex-1 overflow-x-auto overflow-y-hidden pb-4">
          <div className="flex gap-6 h-full min-w-[1000px]">
            {Object.entries(columns).map(([status, columnTasks]) => (
              <div key={status} className="flex-1 min-w-[280px] flex flex-col bg-muted/30 rounded-xl p-3 border border-border/50">
                <div className="flex items-center justify-between mb-3 px-1">
                  <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">
                    {status.replace("_", " ")}
                  </h3>
                  <span className="bg-background text-xs font-mono px-2 py-0.5 rounded-full border border-border shadow-sm">
                    {columnTasks.length}
                  </span>
                </div>
                
                <div className="flex-1 overflow-y-auto space-y-3 pr-1 custom-scrollbar">
                  {columnTasks.map(task => (
                    <TaskCard key={task.id} task={task} onEdit={handleEditTask} />
                  ))}
                  {columnTasks.length === 0 && (
                    <div className="h-24 border-2 border-dashed border-border/50 rounded-lg flex items-center justify-center text-muted-foreground text-xs italic">
                      No tasks
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="burndown" className="flex-1 overflow-y-auto">
          <Card>
            <CardHeader>
              <CardTitle>Sprint Burndown</CardTitle>
            </CardHeader>
            <CardContent>
              <BurndownChart data={burndownData} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <TaskDialog 
        open={isDialogOpen} 
        onOpenChange={setIsDialogOpen}
        sprintId={activeSprint.id}
        taskToEdit={editingTask}
      />
    </div>
  );
}
