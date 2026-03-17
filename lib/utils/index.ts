import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, parseISO } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number | null | undefined, currency = "USD"): string {
  if (amount == null) return "—";
  return new Intl.NumberFormat("en-US", { style: "currency", currency, minimumFractionDigits: 2 }).format(amount);
}

export function formatDate(date: Date | string | null | undefined, fmt = "MMM d, yyyy"): string {
  if (!date) return "—";
  const d = typeof date === "string" ? parseISO(date) : date;
  return format(d, fmt);
}

export function statusColor(status: string): string {
  switch (status) {
    case "PROCESSED":  return "bg-emerald-100 text-emerald-700 border-emerald-200";
    case "PROCESSING": return "bg-amber-100 text-amber-700 border-amber-200";
    case "PENDING":    return "bg-slate-100 text-slate-600 border-slate-200";
    case "FAILED":     return "bg-red-100 text-red-700 border-red-200";
    default:           return "bg-slate-100 text-slate-600 border-slate-200";
  }
}

export const CATEGORIES = [
  { value: "Food",          label: "Food & Dining",  emoji: "🍔", color: "#f97316" },
  { value: "Travel",        label: "Travel",          emoji: "✈️", color: "#3b82f6" },
  { value: "Shopping",      label: "Shopping",        emoji: "🛍️", color: "#8b5cf6" },
  { value: "Office",        label: "Office",          emoji: "🏢", color: "#6366f1" },
  { value: "Utilities",     label: "Utilities",       emoji: "⚡", color: "#eab308" },
  { value: "Healthcare",    label: "Healthcare",      emoji: "🏥", color: "#ec4899" },
  { value: "Entertainment", label: "Entertainment",   emoji: "🎬", color: "#14b8a6" },
  { value: "Other",         label: "Other",           emoji: "📦", color: "#94a3b8" },
] as const;

export type CategoryValue = (typeof CATEGORIES)[number]["value"];

export function getCategoryConfig(category?: string | null) {
  return CATEGORIES.find((c) => c.value === category) ?? CATEGORIES.at(-1)!;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function truncate(str: string, max: number): string {
  return str.length > max ? str.slice(0, max) + "…" : str;
}
