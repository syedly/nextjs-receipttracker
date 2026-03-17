"use client";
import { useEffect, useState } from "react";
import { TrendingUp, TrendingDown, Receipt, DollarSign, Calendar, Calculator } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { cn } from "@/lib/utils";

export default function StatsCards() {
  const [data, setData]     = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/analytics").then((r) => r.json()).then(setData).finally(() => setLoading(false));
  }, []);

  const cards = [
    { label: "Total Spent",     value: formatCurrency(data?.totalSpent),        icon: DollarSign, color: "text-blue-600 bg-blue-100 dark:bg-blue-900/30",    delay: "stagger-1" },
    { label: "Total Receipts",  value: data?.totalReceipts?.toString() ?? "—",  icon: Receipt,    color: "text-violet-600 bg-violet-100 dark:bg-violet-900/30", delay: "stagger-2" },
    { label: "This Month",      value: formatCurrency(data?.currentMonthSpent), icon: Calendar,   color: "text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30", delay: "stagger-3", sub: data ? { value: data.monthOverMonthChange, label: "vs last month" } : undefined },
    { label: "Avg per Receipt", value: formatCurrency(data?.avgPerReceipt),     icon: Calculator, color: "text-amber-600 bg-amber-100 dark:bg-amber-900/30",   delay: "stagger-4" },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map(({ label, value, icon: Icon, color, delay, sub }) => (
        <div key={label} className={cn("bg-card rounded-xl border border-border p-5 animate-fade-up opacity-0", delay)} style={{ animationFillMode: "forwards" }}>
          {loading ? (
            <div className="space-y-3">
              <div className="skeleton h-9 w-9 rounded-lg" />
              <div className="skeleton h-4 w-24 rounded" />
              <div className="skeleton h-7 w-32 rounded" />
            </div>
          ) : (
            <>
              <div className={cn("w-9 h-9 rounded-lg flex items-center justify-center mb-3", color)}>
                <Icon className="w-4 h-4" />
              </div>
              <p className="text-sm text-muted-foreground">{label}</p>
              <p className="text-2xl font-bold mt-0.5">{value}</p>
              {sub && (
                <div className="flex items-center gap-1 mt-1.5">
                  {sub.value >= 0 ? <TrendingUp className="w-3.5 h-3.5 text-emerald-500" /> : <TrendingDown className="w-3.5 h-3.5 text-red-500" />}
                  <span className={cn("text-xs font-medium", sub.value >= 0 ? "text-emerald-600" : "text-red-600")}>{Math.abs(sub.value).toFixed(1)}%</span>
                  <span className="text-xs text-muted-foreground">{sub.label}</span>
                </div>
              )}
            </>
          )}
        </div>
      ))}
    </div>
  );
}
