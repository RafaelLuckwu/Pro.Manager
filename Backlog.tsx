import { useState } from "react";
import { useSprints, useCreateSprint } from "@/hooks/use-sprints";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { CalendarIcon, Plus, ChevronRight } from "lucide-react";
import { format } from "date-fns";

export default function Backlog() {
  const { data: sprints, isLoading } = useSprints();
  const createSprint = useCreateSprint();
  const [newSprintName, setNewSprintName] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const plannedSprints = sprints?.filter(s => s.status === "planned") || [];

  const handleCreateSprint = async () => {
    try {
      // Create a default 2-week sprint starting tomorrow
      const startDate = new Date();
      startDate.setDate(startDate.getDate() + 1);
      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + 14);

      await createSprint.mutateAsync({
        name: newSprintName,
        goal: "Define sprint goal...",
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        status: "planned",
        totalPoints: 0,
        completedPoints: 0
      });
      setIsDialogOpen(false);
      setNewSprintName("");
    } catch (e) {
      console.error(e);
    }
  };

  if (isLoading) return <div className="p-8">Loading backlog...</div>;

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-heading">Backlog</h1>
          <p className="text-muted-foreground mt-1">Manage future sprints and unassigned work.</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" /> Create Sprint
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Sprint</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Sprint Name</Label>
                <Input 
                  value={newSprintName} 
                  onChange={(e) => setNewSprintName(e.target.value)} 
                  placeholder="Sprint 43" 
                />
              </div>
              <Button onClick={handleCreateSprint} disabled={!newSprintName || createSprint.isPending}>
                {createSprint.isPending ? "Creating..." : "Create Sprint"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-6">
        {plannedSprints.length === 0 ? (
          <div className="text-center py-12 bg-muted/20 rounded-xl border border-dashed">
            <p className="text-muted-foreground">No planned sprints. Create one to get started.</p>
          </div>
        ) : (
          plannedSprints.map(sprint => (
            <Card key={sprint.id} className="overflow-hidden group hover:border-primary/50 transition-colors">
              <div className="h-1 bg-gradient-to-r from-primary/50 to-transparent" />
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div className="flex items-center gap-3">
                  <div className="bg-primary/10 p-2 rounded-lg">
                    <ChevronRight className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{sprint.name}</h3>
                    <p className="text-sm text-muted-foreground flex items-center gap-2">
                      <CalendarIcon className="w-3 h-3" />
                      {format(new Date(sprint.startDate), 'MMM d')} - {format(new Date(sprint.endDate), 'MMM d')}
                      <span className="text-xs px-1.5 py-0.5 rounded-full bg-muted border ml-2">
                        {sprint.totalPoints} pts
                      </span>
                    </p>
                  </div>
                </div>
                <Button variant="ghost" size="sm">Edit Sprint</Button>
              </CardHeader>
              <CardContent>
                <div className="mt-4 pt-4 border-t border-border/50">
                  <div className="text-sm text-muted-foreground italic">
                    {sprint.goal || "No goal set"}
                  </div>
                  {/* Future: Add list of tasks assigned to this sprint here */}
                  <div className="mt-4 h-24 bg-muted/30 rounded border border-dashed flex items-center justify-center text-xs text-muted-foreground">
                    Drop tasks here to plan
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
