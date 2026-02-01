import { useSprints } from "@/hooks/use-sprints";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  ArrowRight, 
  CalendarDays, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle2, 
  Clock 
} from "lucide-react";
import { format } from "date-fns";
import { Link } from "wouter";

export default function Dashboard() {
  const { data: sprints, isLoading } = useSprints();
  const activeSprint = sprints?.find(s => s.status === "active");

  if (isLoading) {
    return (
      <div className="p-8 grid gap-6">
        <div className="h-40 bg-muted animate-pulse rounded-xl" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="h-32 bg-muted animate-pulse rounded-xl" />
          <div className="h-32 bg-muted animate-pulse rounded-xl" />
          <div className="h-32 bg-muted animate-pulse rounded-xl" />
        </div>
      </div>
    );
  }

  // Calculate some dummy metrics if no real metrics service
  const spi = activeSprint ? (activeSprint.completedPoints / (activeSprint.totalPoints || 1)) : 0;
  const progress = activeSprint && activeSprint.totalPoints > 0 
    ? Math.round((activeSprint.completedPoints / activeSprint.totalPoints) * 100) 
    : 0;

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Overview of project health and sprint progress.</p>
        </div>
        <Link href="/active-sprint">
          <Button size="lg" className="shadow-lg shadow-primary/20">
            View Active Sprint <ArrowRight className="ml-2 w-4 h-4" />
          </Button>
        </Link>
      </div>

      {activeSprint ? (
        <Card className="border-primary/20 bg-gradient-to-br from-card to-primary/5 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-32 bg-primary/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
          
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div>
                <Badge className="mb-2 bg-primary/10 text-primary border-primary/20 hover:bg-primary/20">Active Sprint</Badge>
                <CardTitle className="text-2xl">{activeSprint.name}</CardTitle>
                <CardDescription className="flex items-center gap-2 mt-1">
                  <CalendarDays className="w-4 h-4" />
                  {format(new Date(activeSprint.startDate), "MMM d")} - {format(new Date(activeSprint.endDate), "MMM d, yyyy")}
                </CardDescription>
              </div>
              <div className="text-right hidden sm:block">
                <div className="text-sm text-muted-foreground mb-1">Schedule Variance</div>
                <div className={`text-2xl font-bold font-heading ${spi >= 1 ? 'text-green-600' : 'text-orange-500'}`}>
                  {spi.toFixed(2)} SPI
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between text-sm font-medium">
                <span>Sprint Goal Progress</span>
                <span>{progress}%</span>
              </div>
              <Progress value={progress} className="h-3" />
              <div className="flex justify-between text-xs text-muted-foreground pt-1">
                <span>{activeSprint.completedPoints} points completed</span>
                <span>{activeSprint.totalPoints} total planned</span>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="bg-muted/30 border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-4">
              <Clock className="w-6 h-6 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold">No Active Sprint</h3>
            <p className="text-muted-foreground max-w-sm mt-2 mb-6">
              There is currently no active sprint. Plan a new sprint from the backlog to get started.
            </p>
            <Link href="/backlog">
              <Button variant="outline">Go to Backlog</Button>
            </Link>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
              Velocity Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold font-heading">24</span>
              <span className="text-sm text-green-600 flex items-center">
                <TrendingUp className="w-3 h-3 mr-1" /> +12%
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">Average points per sprint (last 3)</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
              Defect Density
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold font-heading">3.5%</span>
              <span className="text-sm text-green-600 flex items-center">
                <CheckCircle2 className="w-3 h-3 mr-1" /> Low
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">Bugs per story point</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
              Blocked Items
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold font-heading text-orange-500">2</span>
              <span className="text-sm text-muted-foreground">tasks</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">Requiring immediate attention</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-start gap-4 pb-4 border-b border-border last:border-0 last:pb-0">
                  <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center shrink-0">
                    <span className="text-xs font-bold text-secondary-foreground">JD</span>
                  </div>
                  <div>
                    <p className="text-sm text-foreground">
                      <span className="font-semibold">John Doe</span> completed task <span className="text-primary font-medium">#124 API Integration</span>
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">2 hours ago</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Upcoming Deadlines</CardTitle>
          </CardHeader>
          <CardContent>
             <div className="space-y-3">
               <div className="flex items-center justify-between p-3 rounded-lg bg-red-500/5 border border-red-500/10">
                 <div className="flex items-center gap-3">
                   <AlertCircle className="w-5 h-5 text-red-500" />
                   <div>
                     <p className="text-sm font-medium text-red-900 dark:text-red-200">Sprint Review</p>
                     <p className="text-xs text-red-700/70 dark:text-red-300/70">Friday, 2:00 PM</p>
                   </div>
                 </div>
                 <Badge variant="outline" className="border-red-200 text-red-700">Critical</Badge>
               </div>
               
               <div className="flex items-center justify-between p-3 rounded-lg bg-blue-500/5 border border-blue-500/10">
                 <div className="flex items-center gap-3">
                   <CalendarDays className="w-5 h-5 text-blue-500" />
                   <div>
                     <p className="text-sm font-medium text-blue-900 dark:text-blue-200">Backlog Grooming</p>
                     <p className="text-xs text-blue-700/70 dark:text-blue-300/70">Wednesday, 10:00 AM</p>
                   </div>
                 </div>
                 <Badge variant="outline" className="border-blue-200 text-blue-700">Team</Badge>
               </div>
             </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
