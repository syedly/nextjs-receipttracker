"use client";
import { useEffect, useState } from "react";
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { TrendingUp, TrendingDown, DollarSign, Receipt, BarChart3 } from "lucide-react";
import { formatCurrency, cn } from "@/lib/utils";

export default function AnalyticsPageClient() {
  const [data, setData]       = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/analytics").then((r) => r.json()).then(setData).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="p-8 space-y-6">
      <div className="skeleton h-8 w-40 rounded" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">{[1,2,3].map((i) => <div key={i} className="skeleton h-28 rounded-xl" />)}</div>
      <div className="skeleton h-72 rounded-xl" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6"><div className="skeleton h-64 rounded-xl" /><div className="skeleton h-64 rounded-xl" /></div>
    </div>
  );

  if (!data) return <div className="p-8 text-muted-foreground">Failed to load analytics.</div>;

  const tooltipStyle = { background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "0.75rem", fontSize: 12 };

  return (
    <div className="page-enter">
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b border-border px-6 lg:px-8 py-4">
        <div className="flex items-center gap-3">
          <BarChart3 className="w-5 h-5 text-primary" />
          <h1 className="text-xl font-semibold">Analytics</h1>
        </div>
      </header>

      <div className="p-6 lg:p-8 space-y-8">
        {/* KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: "Total Spent",    value: formatCurrency(data.totalSpent),        icon: DollarSign, color: "text-blue-600 bg-blue-100 dark:bg-blue-900/30" },
            { label: "Total Receipts", value: data.totalReceipts.toString(),           icon: Receipt,    color: "text-violet-600 bg-violet-100 dark:bg-violet-900/30" },
            { label: "This Month",     value: formatCurrency(data.currentMonthSpent), icon: TrendingUp,  color: "text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30",
              sub: `${data.monthOverMonthChange >= 0 ? "+" : ""}${data.monthOverMonthChange.toFixed(1)}% vs last month`, pos: data.monthOverMonthChange >= 0 },
          ].map(({ label, value, icon: Icon, color, sub, pos }) => (
            <div key={label} className="bg-card rounded-xl border border-border p-5">
              <div className={cn("w-9 h-9 rounded-lg flex items-center justify-center mb-3", color)}><Icon className="w-4 h-4" /></div>
              <p className="text-sm text-muted-foreground">{label}</p>
              <p className="text-2xl font-bold mt-0.5">{value}</p>
              {sub && (
                <p className={cn("text-xs mt-1.5 flex items-center gap-1", pos ? "text-emerald-600" : "text-red-500")}>
                  {pos ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}{sub}
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Monthly trend */}
        <div className="bg-card rounded-2xl border border-border p-6">
          <h2 className="font-semibold mb-1">Monthly Spending</h2>
          <p className="text-xs text-muted-foreground mb-6">Last 12 months</p>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={data.monthlySpending} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <defs>
                <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#3b82f6" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
              <YAxis tickFormatter={(v) => `$${v}`} tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" width={60} />
              <Tooltip formatter={(v: number) => [formatCurrency(v), "Spent"]} contentStyle={tooltipStyle} />
              <Area type="monotone" dataKey="total" stroke="#3b82f6" strokeWidth={2} fill="url(#grad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Category breakdown */}
          <div className="bg-card rounded-2xl border border-border p-6">
            <h2 className="font-semibold mb-1">Category Breakdown</h2>
            <p className="text-xs text-muted-foreground mb-4">By total spend</p>
            {data.categoryBreakdown.length === 0 ? (
              <p className="text-sm text-muted-foreground py-10 text-center">No data yet</p>
            ) : (
              <div className="flex flex-col lg:flex-row items-center gap-6">
                <ResponsiveContainer width={180} height={180}>
                  <PieChart>
                    <Pie data={data.categoryBreakdown} dataKey="total" nameKey="category" cx="50%" cy="50%" innerRadius={50} outerRadius={80} strokeWidth={2} stroke="hsl(var(--card))">
                      {data.categoryBreakdown.map((entry: any, i: number) => <Cell key={i} fill={entry.color} />)}
                    </Pie>
                    <Tooltip formatter={(v: number) => [formatCurrency(v), "Spent"]} contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex-1 space-y-2 w-full">
                  {data.categoryBreakdown.slice(0, 6).map(({ category, total, percentage, color, emoji }: any) => (
                    <div key={category} className="flex items-center gap-2">
                      <span className="text-sm">{emoji}</span>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-0.5">
                          <span className="text-xs font-medium">{category}</span>
                          <span className="text-xs text-muted-foreground">{percentage.toFixed(0)}%</span>
                        </div>
                        <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${percentage}%`, background: color }} />
                        </div>
                      </div>
                      <span className="text-xs font-semibold w-16 text-right">{formatCurrency(total)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Top merchants */}
          <div className="bg-card rounded-2xl border border-border p-6">
            <h2 className="font-semibold mb-1">Top Merchants</h2>
            <p className="text-xs text-muted-foreground mb-4">By total spend</p>
            {data.topMerchants.length === 0 ? (
              <p className="text-sm text-muted-foreground py-10 text-center">No data yet</p>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={data.topMerchants.slice(0, 6)} layout="vertical" margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
                  <XAxis type="number" tickFormatter={(v) => `$${v}`} tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
                  <YAxis type="category" dataKey="merchant" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" width={80} tickFormatter={(v: string) => v.length > 10 ? v.slice(0, 10) + "…" : v} />
                  <Tooltip formatter={(v: number) => [formatCurrency(v), "Spent"]} contentStyle={tooltipStyle} />
                  <Bar dataKey="total" fill="#6366f1" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
