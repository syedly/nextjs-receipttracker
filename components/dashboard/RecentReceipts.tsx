"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, RefreshCw } from "lucide-react";
import ReceiptRow from "@/components/receipts/ReceiptRow";

export default function RecentReceipts() {
  const [receipts, setReceipts] = useState<any[]>([]);
  const [loading, setLoading]   = useState(true);

  const load = () => {
    setLoading(true);
    fetch("/api/receipts?limit=8").then((r) => r.json()).then((d) => setReceipts(d.data ?? [])).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="bg-card rounded-xl border border-border">
      <div className="flex items-center justify-between px-5 py-4 border-b border-border">
        <h2 className="font-semibold">Recent Receipts</h2>
        <div className="flex items-center gap-2">
          <button onClick={load} className="p-1.5 rounded-lg hover:bg-accent transition-colors text-muted-foreground" title="Refresh">
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          </button>
          <Link href="/receipts" className="flex items-center gap-1 text-xs text-primary hover:underline font-medium">
            View all <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
      <div className="divide-y divide-border">
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 px-5 py-3.5">
              <div className="skeleton h-9 w-9 rounded-lg" />
              <div className="flex-1 space-y-1.5"><div className="skeleton h-3.5 w-32 rounded" /><div className="skeleton h-3 w-20 rounded" /></div>
              <div className="skeleton h-4 w-16 rounded" />
            </div>
          ))
        ) : receipts.length === 0 ? (
          <div className="py-16 text-center text-muted-foreground">
            <p className="text-sm">No receipts yet.</p>
            <Link href="/upload" className="text-primary text-sm hover:underline mt-1 inline-block">Upload your first receipt →</Link>
          </div>
        ) : (
          receipts.map((r) => <ReceiptRow key={r._id} receipt={r} />)
        )}
      </div>
    </div>
  );
}
