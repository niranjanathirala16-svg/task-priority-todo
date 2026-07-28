import { useGetTodoStats } from "@workspace/api-client-react";
import { Loader2, CheckCircle2, Circle, Target, Flame } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

export default function Stats() {
  const { data: stats, isLoading } = useGetTodoStats();

  if (isLoading) {
    return (
      <div className="px-6 md:px-12 py-10 md:py-16 max-w-5xl mx-auto w-full flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary/40" />
      </div>
    );
  }

  if (!stats) return null;

  const completionRate = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  const chartData = [
  { name: "Low", count: stats?.byPriority?.low ?? 0, color: "hsl(var(--chart-2))" },
  { name: "Medium", count: stats?.byPriority?.medium ?? 0, color: "hsl(var(--chart-3))" },
  { name: "High", count: stats?.byPriority?.high ?? 0, color: "hsl(var(--chart-4))" },
];

  return (
    <div className="px-6 md:px-12 py-10 md:py-16 max-w-5xl mx-auto w-full">
      <header className="mb-12">
        <h1 className="text-4xl md:text-5xl font-serif text-foreground mb-4 tracking-tight">Insights</h1>
        <p className="text-muted-foreground text-lg">A reflection of your focus and progress.</p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6 mb-12">
        <StatCard 
          title="Total Tasks" 
          value={stats.total} 
          icon={<Target className="w-6 h-6 text-primary" />} 
          subtitle="Everything on your plate"
          delay={0}
        />
        <StatCard 
          title="Completed" 
          value={stats.completed} 
          icon={<CheckCircle2 className="w-6 h-6 text-primary/80" />} 
          subtitle={`${completionRate}% completion rate`}
          delay={100}
        />
        <StatCard 
          title="Pending" 
          value={stats.pending} 
          icon={<Circle className="w-6 h-6 text-muted-foreground/50" />} 
          subtitle="Waiting for attention"
          delay={200}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
        <div className="bg-card border border-card-border p-6 md:p-8 rounded-3xl shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-500 delay-300 fill-mode-both">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-xl text-orange-600 dark:text-orange-400">
              <Flame className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-serif text-foreground">Priority Heatmap</h2>
          </div>
          
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 13, fontWeight: 500 }} 
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 13 }}
                  allowDecimals={false}
                />
                <Tooltip 
                  cursor={{ fill: 'hsl(var(--secondary))', opacity: 0.5 }}
                  contentStyle={{ 
                    borderRadius: '12px', 
                    border: '1px solid hsl(var(--border))', 
                    backgroundColor: 'hsl(var(--card))', 
                    boxShadow: 'var(--shadow-md)',
                    padding: '12px'
                  }}
                  itemStyle={{ fontWeight: 600, color: 'hsl(var(--foreground))' }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={60}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-card border border-card-border p-6 md:p-8 rounded-3xl shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-500 delay-400 fill-mode-both flex flex-col">
          <h2 className="text-xl font-serif text-foreground mb-8">Current Balance</h2>
          
          <div className="space-y-10 flex-1">
            <div>
              <div className="flex justify-between items-end mb-3">
                <span className="font-semibold text-foreground tracking-tight">Progress</span>
                <span className="text-3xl font-serif text-primary">{completionRate}%</span>
              </div>
              <div className="h-4 w-full bg-secondary/60 rounded-full overflow-hidden p-0.5 border border-border/40">
                <div 
                  className="h-full bg-primary rounded-full transition-all duration-1000 ease-out relative shadow-sm"
                  style={{ width: `${completionRate}%` }}
                >
                  <div className="absolute inset-0 bg-white/20 w-full h-full rounded-full" />
                </div>
              </div>
            </div>

            <div className="pt-8 border-t border-border/50 flex-1">
              <h3 className="font-semibold text-xs uppercase tracking-widest text-muted-foreground mb-5">By the numbers</h3>
              <ul className="space-y-4">
                {chartData.map((item) => (
                  <li key={item.name} className="flex items-center justify-between group">
                    <div className="flex items-center gap-3">
                      <div className="w-3.5 h-3.5 rounded-md shadow-sm" style={{ backgroundColor: item.color }} />
                      <span className="font-medium text-muted-foreground group-hover:text-foreground transition-colors">{item.name} Priority</span>
                    </div>
                    <span className="font-semibold text-foreground bg-secondary/50 px-3 py-1 rounded-lg border border-border/40">{item.count}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, subtitle, delay }: { title: string, value: number, icon: React.ReactNode, subtitle: string, delay: number }) {
  return (
    <div 
      className="bg-card border border-card-border p-6 md:p-8 rounded-3xl shadow-sm hover:shadow-md transition-all duration-300 animate-in fade-in slide-in-from-bottom-4 fill-mode-both"
      style={{ animationDelay: `${delay}ms`, animationDuration: '500ms' }}
    >
      <div className="flex items-start justify-between mb-6">
        <h3 className="font-semibold text-muted-foreground">{title}</h3>
        <div className="p-2.5 bg-secondary/80 rounded-2xl border border-border/50 shadow-sm">
          {icon}
        </div>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-5xl font-serif text-foreground tracking-tight">{value}</span>
      </div>
      <p className="text-sm font-medium text-muted-foreground/80 mt-3">{subtitle}</p>
    </div>
  );
}