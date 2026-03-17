"use client";
import Link from "next/link";
import { formatCurrency, formatDate, getCategoryConfig, statusColor } from "@/lib/utils";
import { AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

export default function ReceiptRow({ receipt }: { receipt: any }) {
  const cat = getCategoryConfig(receipt.category);
  return (
    <Link href={`/receipts/${receipt._id}`} className="flex items-center gap-4 px-5 py-3.5 hover:bg-accent/50 transition-colors group">
      <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center flex-shrink-0 text-lg">{cat.emoji}</div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-sm font-medium truncate">{receipt.merchant ?? receipt.fileName}</p>
          {receipt.isDuplicate && (
            <span title="Possible duplicate">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
            </span>
          )}
        </div>
        <p className="text-xs text-muted-foreground mt-0.5">{formatDate(receipt.date ?? receipt.createdAt)} · {cat.label}</p>
      </div>
      <div className="text-right flex-shrink-0 space-y-1">
        <p className="text-sm font-semibold">{receipt.total != null ? formatCurrency(receipt.total, receipt.currency ?? "USD") : "—"}</p>
        <span className={cn("inline-block text-[10px] font-medium px-2 py-0.5 rounded-full", statusColor(receipt.status))}>{receipt.status}</span>
      </div>
    </Link>
  );
}
