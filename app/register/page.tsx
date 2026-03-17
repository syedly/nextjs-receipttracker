"use client";
import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { Receipt, Eye, EyeOff, Loader2, Sparkles, Shield, BarChart3 } from "lucide-react";
import { toast } from "sonner";

const FEATURES = [
  { icon: Sparkles,  title: "AI Extraction",   desc: "Reads merchant, total, and line items automatically" },
  { icon: BarChart3, title: "Smart Analytics", desc: "Monthly trends, category breakdowns, top merchants" },
  { icon: Shield,    title: "Secure & Private", desc: "JWT auth — your data belongs only to you" },
];

export default function RegisterPage() {
  const { register } = useAuth();
  const [name, setName]       = useState("");
  const [email, setEmail]     = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw]   = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password.length < 8) { setError("Password must be at least 8 characters"); return; }
    setLoading(true);
    try { await register(name, email, password); toast.success("Account created! Welcome."); }
    catch (err: any) { setError(err.message ?? "Registration failed"); }
    finally { setLoading(false); }
  };

  const strength = password.length === 0 ? 0 : password.length < 8 ? 1 : password.length < 12 ? 2 : password.length < 16 ? 3 : 4;

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-indigo-600 via-blue-700 to-blue-800 flex-col justify-center p-16 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(255,255,255,0.1),transparent)]" />
        <div className="relative z-10 max-w-md">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <Receipt className="w-5 h-5" />
            </div>
            <span className="text-xl font-bold">ReceiptAI</span>
          </div>
          <h1 className="text-4xl font-bold mb-4 leading-tight">Your receipts,<br />organized by AI.</h1>
          <p className="text-blue-100 mb-10">Eliminate manual expense tracking forever.</p>
          <div className="space-y-4">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-4 bg-white/10 rounded-xl p-4 backdrop-blur-sm">
                <div className="w-9 h-9 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-semibold">{title}</p>
                  <p className="text-sm text-blue-200">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md space-y-6">
          <div className="flex items-center gap-2 justify-center lg:hidden mb-6">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
              <Receipt className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold">ReceiptAI</span>
          </div>
          <div className="text-center">
            <h2 className="text-2xl font-bold">Create your account</h2>
            <p className="text-muted-foreground mt-1 text-sm">Start tracking in minutes — free</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 text-sm text-red-600 dark:text-red-400">{error}</div>
            )}
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Full Name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Hassan Shah" required className="input-field" />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required className="input-field" />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Password <span className="text-muted-foreground font-normal">(min. 8 characters)</span></label>
              <div className="relative">
                <input type={showPw ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required minLength={8} className="input-field pr-10" />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {password.length > 0 && (
                <div className="flex gap-1 mt-1.5">
                  {[1,2,3,4].map((i) => (
                    <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${
                      strength >= i ? i <= 1 ? "bg-red-400" : i <= 2 ? "bg-amber-400" : i <= 3 ? "bg-blue-400" : "bg-emerald-500" : "bg-muted"
                    }`} />
                  ))}
                </div>
              )}
            </div>
            <button type="submit" disabled={loading} className="w-full py-2.5 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary/90 transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? "Creating account…" : "Create Account"}
            </button>
          </form>
          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="text-primary font-medium hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
