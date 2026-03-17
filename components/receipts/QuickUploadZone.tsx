"use client";
import Link from "next/link";
import { Upload, ArrowRight, Zap } from "lucide-react";

export default function QuickUploadZone() {
  return (
    <div className="bg-card rounded-xl border border-border h-full flex flex-col">
      <div className="px-5 py-4 border-b border-border">
        <h2 className="font-semibold">Quick Upload</h2>
        <p className="text-xs text-muted-foreground mt-0.5">How it works</p>
      </div>
      <div className="flex-1 p-5 space-y-4">
        <div className="space-y-3">
          {[
            { label: "Upload receipt", desc: "Any image or PDF" },
            { label: "AI extracts data", desc: "Merchant, total, items" },
            { label: "Auto-categorized", desc: "Spending insights ready" },
          ].map(({ label, desc }, i) => (
            <div key={label} className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold flex-shrink-0">{i + 1}</div>
              <div><p className="text-sm font-medium">{label}</p><p className="text-xs text-muted-foreground">{desc}</p></div>
            </div>
          ))}
        </div>
        <Link href="/upload" className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold hover:opacity-90 transition-opacity shadow-md shadow-blue-500/20 group">
          <Upload className="w-4 h-4" />Upload Receipts<ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </Link>
        <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/60">
          <Zap className="w-4 h-4 text-amber-500 flex-shrink-0" />
          <p className="text-xs text-muted-foreground"><span className="font-semibold text-foreground">AI-powered</span> — GPT-4o extracts data automatically.</p>
        </div>
      </div>
    </div>
  );
}
