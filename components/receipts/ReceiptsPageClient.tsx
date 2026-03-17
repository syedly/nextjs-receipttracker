"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Search, SlidersHorizontal, Upload, ChevronLeft, ChevronRight } from "lucide-react";
import ReceiptRow from "./ReceiptRow";
import { CATEGORIES, cn } from "@/lib/utils";

const STATUSES = ["all", "PENDING", "PROCESSING", "PROCESSED", "FAILED"];

export default function ReceiptsPageClient() {
  const [receipts, setReceipts]     = useState<any[]>([]);
  const [loading, setLoading]       = useState(true);
  const [total, setTotal]           = useState(0);
  const [page, setPage]             = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch]         = useState("");
  const [category, setCategory]     = useState("all");
  const [status, setStatus]         = useState("all");

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: page.toString(), limit: "20", ...(search && { search }), ...(category !== "all" && { category }), ...(status !== "all" && { status }) });
    const res  = await fetch(`/api/receipts?${params}`);
    const data = await res.json();
    setReceipts(data.data ?? []);
    setTotal(data.total ?? 0);
    setTotalPages(data.totalPages ?? 1);
    setLoading(false);
  }, [page, search, category, status]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setPage(1); }, [search, category, status]);

  return (
    <div className="page-enter">
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b border-border px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between">
          <div><h1 className="text-xl font-semibold">Receipts</h1><p className="text-sm text-muted-foreground mt-0.5">{total} receipt{total !== 1 ? "s" : ""}</p></div>
          <Link href="/upload" className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary/90 transition-colors shadow-sm"><Upload className="w-4 h-4" />Upload</Link>
        </div>
      </header>

      <div className="p-6 lg:p-8 space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search merchant or file name…" className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/30" />
          </div>
          <div className="flex items-center gap-1.5">
            <SlidersHorizontal className="w-4 h-4 text-muted-foreground" />
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="py-2.5 pl-3 pr-8 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/30 cursor-pointer">
              <option value="all">All Categories</option>
              {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.emoji} {c.label}</option>)}
            </select>
          </div>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="py-2.5 pl-3 pr-8 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/30 cursor-pointer">
            {STATUSES.map((s) => <option key={s} value={s}>{s === "all" ? "All Statuses" : s}</option>)}
          </select>
        </div>

        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="hidden sm:grid grid-cols-[1fr_1fr_120px_100px] gap-4 px-5 py-3 border-b border-border bg-muted/40">
            {["Merchant", "Category", "Date", "Amount"].map((h) => <span key={h} className="text-xs font-semibold text-muted-foreground uppercase tracking-wide last:text-right">{h}</span>)}
          </div>
          <div className="divide-y divide-border">
            {loading ? (
              Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-3.5">
                  <div className="skeleton h-9 w-9 rounded-lg" />
                  <div className="flex-1 space-y-1.5"><div className="skeleton h-3.5 w-40 rounded" /><div className="skeleton h-3 w-24 rounded" /></div>
                  <div className="skeleton h-4 w-16 rounded" />
                </div>
              ))
            ) : receipts.length === 0 ? (
              <div className="py-20 text-center">
                <p className="text-muted-foreground text-sm">No receipts match your filters.</p>
                <button onClick={() => { setSearch(""); setCategory("all"); setStatus("all"); }} className="text-primary text-sm hover:underline mt-2">Clear filters</button>
              </div>
            ) : receipts.map((r) => <ReceiptRow key={r._id} receipt={r} />)}
          </div>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-2">
            <p className="text-sm text-muted-foreground">Page {page} of {totalPages}</p>
            <div className="flex items-center gap-2">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className={cn("p-2 rounded-lg border border-border transition-colors", page === 1 ? "opacity-40 cursor-not-allowed" : "hover:bg-muted")}><ChevronLeft className="w-4 h-4" /></button>
              <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} className={cn("p-2 rounded-lg border border-border transition-colors", page === totalPages ? "opacity-40 cursor-not-allowed" : "hover:bg-muted")}><ChevronRight className="w-4 h-4" /></button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
