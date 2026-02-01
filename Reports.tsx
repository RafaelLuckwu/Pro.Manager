import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from "@/components/ui/card";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Legend,
  PieChart,
  Pie,
  Cell
} from "recharts";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Printer, TrendingUp, CheckCircle2, Target } from "lucide-react";

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884d8"];

export default function Reports() {
  const { data: sprints, isLoading } = useQuery<any[]>({
    queryKey: [api.sprints.list.path],
  });

  if (isLoading) return <div className="p-8">Loading reports...</div>;

  const completedSprints = sprints?.filter(s => s.status === "completed") || [];
  const velocityData = completedSprints.map(s => ({
    name: s.name,
    planned: s.totalPoints,
    completed: s.completedPoints,
  })).reverse();

  const totalPlanned = completedSprints.reduce((acc, s) => acc + s.totalPoints, 0);
  const totalCompleted = completedSprints.reduce((acc, s) => acc + s.completedPoints, 0);
  const avgCompletion = totalPlanned > 0 ? (totalCompleted / totalPlanned) * 100 : 0;
  const avgVelocity = completedSprints.length > 0 ? totalCompleted / completedSprints.length : 0;

  const statusDistribution = [
    { name: "Completed", value: totalCompleted },
    { name: "Gap", value: Math.max(0, totalPlanned - totalCompleted) },
  ];

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center print:hidden">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Relatórios de Performance</h1>
          <p className="text-muted-foreground">Métricas Ágeis baseadas no PMBOK</p>
        </div>
        <Button onClick={() => window.print()} variant="outline">
          <Printer className="mr-2 h-4 w-4" />
          Imprimir Relatório
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="hover-elevate">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Velocidade Média</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgVelocity.toFixed(1)} pts</div>
            <p className="text-xs text-muted-foreground">Média por sprint</p>
          </CardContent>
        </Card>
        <Card className="hover-elevate">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Taxa de Entrega</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgCompletion.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">Planned vs Actual</p>
          </CardContent>
        </Card>
        <Card className="hover-elevate">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sprints Finalizadas</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedSprints.length}</div>
            <p className="text-xs text-muted-foreground">Total no projeto</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Gráfico de Velocidade</CardTitle>
            <CardDescription>Comparação de pontos planejados vs entregues</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={velocityData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="planned" fill="hsl(var(--muted))" name="Planejado" radius={[4, 4, 0, 0]} />
                <Bar dataKey="completed" fill="hsl(var(--primary))" name="Entregue" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Distribuição de Valor</CardTitle>
            <CardDescription>Total de pontos acumulados entregues</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px] flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusDistribution}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {statusDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Histórico de Sprints</CardTitle>
          <CardDescription>Resumo executivo de performance</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Sprint</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Planejado</TableHead>
                <TableHead>Realizado</TableHead>
                <TableHead>Eficiência</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sprints?.map((sprint) => {
                const efficiency = sprint.totalPoints > 0 
                  ? (sprint.completedPoints / sprint.totalPoints) * 100 
                  : 0;
                return (
                  <TableRow key={sprint.id}>
                    <TableCell className="font-medium">{sprint.name}</TableCell>
                    <TableCell>
                      <Badge variant={sprint.status === "active" ? "default" : "secondary"}>
                        {sprint.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{sprint.totalPoints} pts</TableCell>
                    <TableCell>{sprint.completedPoints} pts</TableCell>
                    <TableCell>{efficiency.toFixed(1)}%</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
