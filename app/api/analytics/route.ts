import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb/connect";
import { getCurrentUser } from "@/lib/auth";
import { CATEGORIES } from "@/lib/utils";
import { format, subMonths, startOfMonth, endOfMonth } from "date-fns";

export async function GET() {
  try {
    const user = await getCurrentUser();
    await connectDB();
    const { Receipt } = await import("@/lib/models/Receipt");

    const receipts = await Receipt.find({ userId: user._id, status: "PROCESSED" })
      .select("total category merchant date createdAt")
      .lean();

    const now               = new Date();
    const currentMonthStart = startOfMonth(now);
    const lastMonthStart    = startOfMonth(subMonths(now, 1));
    const lastMonthEnd      = endOfMonth(subMonths(now, 1));

    const totalSpent    = receipts.reduce((s, r) => s + (r.total ?? 0), 0);
    const totalReceipts = receipts.length;
    const avgPerReceipt = totalReceipts > 0 ? totalSpent / totalReceipts : 0;

    const currentMonthSpent = receipts.filter((r) => r.date && r.date >= currentMonthStart).reduce((s, r) => s + (r.total ?? 0), 0);
    const lastMonthSpent    = receipts.filter((r) => r.date && r.date >= lastMonthStart && r.date <= lastMonthEnd).reduce((s, r) => s + (r.total ?? 0), 0);
    const monthOverMonthChange = lastMonthSpent > 0 ? ((currentMonthSpent - lastMonthSpent) / lastMonthSpent) * 100 : 0;

    const monthlyMap: Record<string, any> = {};
    for (let i = 11; i >= 0; i--) {
      const d = subMonths(now, i);
      monthlyMap[format(d, "yyyy-MM")] = { month: format(d, "MMM"), year: d.getFullYear(), total: 0, count: 0 };
    }
    receipts.forEach((r) => {
      if (!r.date) return;
      const key = format(r.date, "yyyy-MM");
      if (monthlyMap[key]) { monthlyMap[key].total += r.total ?? 0; monthlyMap[key].count += 1; }
    });

    const catMap: Record<string, { total: number; count: number }> = {};
    receipts.forEach((r) => {
      const cat = r.category ?? "Other";
      catMap[cat] = catMap[cat] ?? { total: 0, count: 0 };
      catMap[cat].total += r.total ?? 0; catMap[cat].count += 1;
    });
    const categoryBreakdown = Object.entries(catMap).map(([category, { total, count }]) => {
      const cfg = CATEGORIES.find((c) => c.value === category) ?? CATEGORIES.at(-1)!;
      return { category, total, count, percentage: totalSpent > 0 ? (total / totalSpent) * 100 : 0, color: cfg.color, emoji: cfg.emoji };
    }).sort((a, b) => b.total - a.total);

    const mMap: Record<string, { total: number; count: number }> = {};
    receipts.forEach((r) => {
      if (!r.merchant) return;
      const key = r.merchant.toLowerCase();
      mMap[key] = mMap[key] ?? { total: 0, count: 0 };
      mMap[key].total += r.total ?? 0; mMap[key].count += 1;
    });
    const topMerchants = Object.entries(mMap)
      .map(([merchant, { total, count }]) => ({ merchant, total, count }))
      .sort((a, b) => b.total - a.total).slice(0, 10);

    return NextResponse.json({ totalSpent, totalReceipts, avgPerReceipt, currentMonthSpent, lastMonthSpent, monthOverMonthChange, monthlySpending: Object.values(monthlyMap), categoryBreakdown, topMerchants });
  } catch (err: any) {
    if (err.message === "Unauthenticated") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    return NextResponse.json({ error: "Failed to fetch analytics" }, { status: 500 });
  }
}
