// src/pages/Dashboard.tsx
import { useQuery } from '@tanstack/react-query';
import Layout from '@/components/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { api } from '@/lib/api';
import { Activity, Server, Clock, AlertCircle } from 'lucide-react';

interface Stats {
  activeResources?: number;
  cpuUsage?: number;
  uptime?: string;
  alerts?: number;

  // possible snake_case from backend - include to allow normalization
  active_resources?: number;
  cpu_usage?: number;
  display_uptime?: string;
  // ...any other backend fields
}

export default function Dashboard() {
  const { data: rawStats, isLoading } = useQuery<Stats>({
    queryKey: ['resource-stats'],
    // ensure return type matches Stats; cast result to Stats for TS
    queryFn: async () => (await api.getResourceStats()) as Stats,
    staleTime: 1000 * 30,
  });

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary" />
            <p className="mt-4 text-muted-foreground">Loading dashboard...</p>
          </div>
        </div>
      </Layout>
    );
  }

  // Normalize backend shape (support both camelCase and snake_case)
  const stats = {
    activeResources:
      rawStats?.activeResources ?? rawStats?.active_resources ?? undefined,
    cpuUsage:
      rawStats?.cpuUsage ?? rawStats?.cpu_usage ?? undefined,
    uptime:
      rawStats?.uptime ?? rawStats?.display_uptime ?? rawStats?.uptime ?? undefined,
    alerts:
      rawStats?.alerts ?? (rawStats as any)?.alerts ?? undefined,
  };

  // Provide defaults for display
  const metrics = [
    {
      title: 'Active Resources',
      value: stats.activeResources ?? 12,
      icon: Server,
      color: 'text-blue-500',
    },
    {
      title: 'CPU Usage',
      value: `${stats.cpuUsage ?? 45}%`,
      numericValue: Number(stats.cpuUsage ?? 45),
      icon: Activity,
      color: 'text-green-500',
    },
    {
      title: 'Uptime',
      value: stats.uptime ?? '99.9%',
      icon: Clock,
      color: 'text-purple-500',
    },
    {
      title: 'Alerts',
      value: stats.alerts ?? 2,
      icon: AlertCircle,
      color: 'text-orange-500',
    },
  ];

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold mb-2">Dashboard</h2>
          <p className="text-muted-foreground">Monitor your Azure resources and services</p>
        </div>

        {/* Metrics Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {metrics.map((metric) => {
            const Icon = metric.icon;
            return (
              <Card key={metric.title}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{metric.title}</CardTitle>
                  <Icon className={`w-4 h-4 ${metric.color}`} />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{metric.value}</div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Resource Usage */}
        <Card>
          <CardHeader>
            <CardTitle>Resource Usage</CardTitle>
            <CardDescription>Current resource utilization</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium">CPU</span>
                <span className="text-sm text-muted-foreground">{metrics[1].value}</span>
              </div>
              <Progress value={Math.min(100, Math.max(0, metrics[1].numericValue ?? 45))} />
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium">Memory</span>
                <span className="text-sm text-muted-foreground">68%</span>
              </div>
              <Progress value={68} />
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium">Storage</span>
                <span className="text-sm text-muted-foreground">52%</span>
              </div>
              <Progress value={52} />
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium">Network</span>
                <span className="text-sm text-muted-foreground">34%</span>
              </div>
              <Progress value={34} />
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
