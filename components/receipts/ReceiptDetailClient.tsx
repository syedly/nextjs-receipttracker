"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowLeft, Edit2, Save, X, Trash2, AlertTriangle, ExternalLink, RefreshCw, FileText } from "lucide-react";
import { toast } from "sonner";
import { formatCurrency, formatDate, getCategoryConfig, statusColor, CATEGORIES, cn } from "@/lib/utils";

export default function ReceiptDetailClient({ receiptId }: { receiptId: string }) {
  const [receipt, setReceipt]   = useState<any>(null);
  const [loading, setLoading]   = useState(true);
  const [editing, setEditing]   = useState(false);
  const [saving, setSaving]     = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm]         = useState<any>({});
  const router = useRouter();

  useEffect(() => {
    fetch(`/api/receipts/${receiptId}`).then((r) => r.json()).then((d) => { setReceipt(d); setForm(d); }).finally(() => setLoading(false));
  }, [receiptId]);

  const save = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/receipts/${receiptId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      if (!res.ok) throw new Error("Save failed");
      const updated = await res.json();
      setReceipt(updated); setEditing(false);
      toast.success("Receipt updated");
    } catch { toast.error("Failed to save"); }
    finally { setSaving(false); }
  };

  const del = async () => {
    if (!confirm("Delete this receipt? This cannot be undone.")) return;
    setDeleting(true);
    try {
      await fetch(`/api/receipts/${receiptId}`, { method: "DELETE" });
      toast.success("Deleted"); router.push("/receipts");
    } catch { toast.error("Failed to delete"); setDeleting(false); }
  };

  if (loading) return (
    <div className="p-8 space-y-4 max-w-5xl mx-auto">
      <div className="skeleton h-8 w-48 rounded" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="skeleton h-80 rounded-2xl" />
        <div className="space-y-3">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-12 rounded-xl" />)}</div>
      </div>
    </div>
  );

  if (!receipt) return <div className="p-8 text-center text-muted-foreground">Receipt not found. <button onClick={() => router.push("/receipts")} className="text-primary underline">Go back</button></div>;

  const cat   = getCategoryConfig(receipt.category);
  const isPDF = receipt.fileType === "application/pdf";

  return (
    <div className="page-enter p-6 lg:p-8 max-w-5xl mx-auto space-y-6">
      {/* Toolbar */}
      <div className="flex items-center justify-between">
        <button onClick={() => router.back()} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"><ArrowLeft className="w-4 h-4" />Back</button>
        <div className="flex items-center gap-2">
          {editing ? (
            <>
              <button onClick={() => { setForm(receipt); setEditing(false); }} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-sm hover:bg-muted"><X className="w-3.5 h-3.5" />Cancel</button>
              <button onClick={save} disabled={saving} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-white text-sm hover:bg-primary/90 disabled:opacity-60"><Save className="w-3.5 h-3.5" />{saving ? "Saving…" : "Save"}</button>
            </>
          ) : (
            <>
              <button onClick={() => setEditing(true)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-sm hover:bg-muted"><Edit2 className="w-3.5 h-3.5" />Edit</button>
              <button onClick={del} disabled={deleting} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 text-red-600 text-sm hover:bg-red-50 dark:hover:bg-red-950/30 disabled:opacity-60"><Trash2 className="w-3.5 h-3.5" />{deleting ? "Deleting…" : "Delete"}</button>
            </>
          )}
        </div>
      </div>

      {receipt.isDuplicate && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40">
          <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-amber-700 dark:text-amber-300">
            <p className="font-semibold">Possible duplicate detected</p>
            <p className="text-xs mt-0.5">A receipt with the same merchant, date, and total may already exist.</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Image */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-card rounded-2xl border border-border overflow-hidden">
            <div className="px-4 py-3 border-b border-border flex items-center justify-between">
              <span className="text-sm font-medium">Receipt Image</span>
              <a href={receipt.imageUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline flex items-center gap-1">Open <ExternalLink className="w-3 h-3" /></a>
            </div>
            <div className="p-3">
              {isPDF ? (
                <div className="aspect-[3/4] bg-muted rounded-xl flex flex-col items-center justify-center gap-2">
                  <FileText className="w-10 h-10 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">PDF Document</p>
                  <a href={receipt.imageUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-primary underline">Open PDF →</a>
                </div>
              ) : (
                <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-muted">
                  <Image src={receipt.imageUrl} alt="Receipt" fill className="object-contain" />
                </div>
              )}
            </div>
          </div>
          <div className="bg-card rounded-xl border border-border px-4 py-3 flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Status</span>
            <div className="flex items-center gap-2">
              <span className={cn("text-xs font-medium px-2.5 py-1 rounded-full", statusColor(receipt.status))}>{receipt.status}</span>
              {receipt.status === "PROCESSING" && <RefreshCw className="w-3.5 h-3.5 text-muted-foreground animate-spin" />}
            </div>
          </div>
        </div>

        {/* Data */}
        <div className="lg:col-span-3 space-y-4">
          <div className="bg-card rounded-2xl border border-border">
            <div className="px-5 py-4 border-b border-border">
              <h2 className="font-semibold">Extracted Data</h2>
              {receipt.categoryConfidence && <p className="text-xs text-muted-foreground mt-0.5">AI confidence: {Math.round(receipt.categoryConfidence * 100)}%</p>}
            </div>
            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { label: "Merchant",       field: "merchant",       type: "text" },
                { label: "Date",           field: "date",           type: "date" },
                { label: "Total",          field: "total",          type: "number" },
                { label: "Tax",            field: "tax",            type: "number" },
                { label: "Payment Method", field: "paymentMethod",  type: "text" },
              ].map(({ label, field, type }) => (
                <div key={field}>
                  <p className="text-xs text-muted-foreground mb-1.5 font-medium">{label}</p>
                  {editing ? (
                    <input
                      type={type}
                      step={type === "number" ? "0.01" : undefined}
                      value={type === "date" && form[field] ? new Date(form[field]).toISOString().split("T")[0] : (form[field] ?? "")}
                      onChange={(e) => setForm((f: any) => ({ ...f, [field]: type === "number" ? parseFloat(e.target.value) || null : type === "date" ? (e.target.value ? new Date(e.target.value) : null) : e.target.value }))}
                      className="input-field"
                    />
                  ) : (
                    <p className={cn("text-sm font-medium", field === "total" && "text-emerald-600")}>
                      {field === "total" || field === "tax" ? formatCurrency(receipt[field], receipt.currency ?? "USD") : field === "date" ? formatDate(receipt[field]) : receipt[field] || "—"}
                    </p>
                  )}
                </div>
              ))}
              <div>
                <p className="text-xs text-muted-foreground mb-1.5 font-medium">Category</p>
                {editing ? (
                  <select value={form.category ?? "Other"} onChange={(e) => setForm((f: any) => ({ ...f, category: e.target.value }))} className="input-field">
                    {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.emoji} {c.label}</option>)}
                  </select>
                ) : (
                  <div className="flex items-center gap-2"><span>{cat.emoji}</span><p className="text-sm font-medium">{cat.label}</p></div>
                )}
              </div>
            </div>
          </div>

          {receipt.items?.length > 0 && (
            <div className="bg-card rounded-2xl border border-border">
              <div className="px-5 py-4 border-b border-border">
                <h2 className="font-semibold">Line Items</h2>
                <p className="text-xs text-muted-foreground">{receipt.items.length} items</p>
              </div>
              <div className="divide-y divide-border">
                {receipt.items.map((item: any, i: number) => (
                  <div key={i} className="flex items-center justify-between px-5 py-3">
                    <div><p className="text-sm font-medium">{item.name}</p>{item.quantity > 1 && <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>}</div>
                    <p className="text-sm font-semibold">{formatCurrency(item.price)}</p>
                  </div>
                ))}
              </div>
              <div className="px-5 py-3 border-t border-border flex items-center justify-between bg-muted/30">
                <p className="text-sm font-semibold">Total</p>
                <p className="text-sm font-bold">{formatCurrency(receipt.items.reduce((s: number, i: any) => s + i.price, 0))}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
