"use client";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { User, Lock, LogOut, Loader2, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props { user: { id: string; name: string; email: string } }

export default function SettingsClient({ user }: Props) {
  const { logout, refresh } = useAuth();
  const [name, setName]       = useState(user.name);
  const [email, setEmail]     = useState(user.email);
  const [saving, setSaving]   = useState(false);
  const [curPw, setCurPw]     = useState("");
  const [newPw, setNewPw]     = useState("");
  const [confPw, setConfPw]   = useState("");
  const [savingPw, setSavingPw] = useState(false);
  const [tab, setTab]         = useState<"profile" | "password">("profile");

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true);
    try {
      const res = await fetch("/api/auth/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email }) });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error);
      await refresh();
      toast.success("Profile updated");
    } catch (err: any) { toast.error(err.message); }
    finally { setSaving(false); }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPw !== confPw) { toast.error("Passwords do not match"); return; }
    if (newPw.length < 8) { toast.error("New password must be at least 8 characters"); return; }
    setSavingPw(true);
    try {
      const res = await fetch("/api/auth/password", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ currentPassword: curPw, newPassword: newPw }) });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error);
      toast.success("Password changed");
      setCurPw(""); setNewPw(""); setConfPw("");
    } catch (err: any) { toast.error(err.message); }
    finally { setSavingPw(false); }
  };

  return (
    <div className="page-enter p-6 lg:p-10 max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center"><Settings className="w-4 h-4 text-muted-foreground" /></div>
        <div><h1 className="text-xl font-semibold">Settings</h1><p className="text-sm text-muted-foreground">Manage your account</p></div>
      </div>

      <div className="flex gap-1 p-1 bg-muted rounded-xl mb-6 w-fit">
        {(["profile", "password"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={cn("px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize", tab === t ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground")}>
            {t === "profile" ? "Profile" : "Password"}
          </button>
        ))}
      </div>

      {tab === "profile" && (
        <div className="bg-card rounded-2xl border border-border p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center"><User className="w-5 h-5 text-primary" /></div>
            <div><p className="font-semibold">{user.name}</p><p className="text-sm text-muted-foreground">{user.email}</p></div>
          </div>
          <form onSubmit={saveProfile} className="space-y-4">
            <div className="space-y-1.5"><label className="text-sm font-medium">Full Name</label><input value={name} onChange={(e) => setName(e.target.value)} className="input-field" required /></div>
            <div className="space-y-1.5"><label className="text-sm font-medium">Email</label><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-field" required /></div>
            <button type="submit" disabled={saving} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 disabled:opacity-60">
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}{saving ? "Saving…" : "Save Changes"}
            </button>
          </form>
        </div>
      )}

      {tab === "password" && (
        <div className="bg-card rounded-2xl border border-border p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center"><Lock className="w-4 h-4 text-amber-600" /></div>
            <div><p className="font-semibold">Change Password</p><p className="text-sm text-muted-foreground">Update your account password</p></div>
          </div>
          <form onSubmit={changePassword} className="space-y-4">
            <div className="space-y-1.5"><label className="text-sm font-medium">Current Password</label><input type="password" value={curPw} onChange={(e) => setCurPw(e.target.value)} className="input-field" required /></div>
            <div className="space-y-1.5"><label className="text-sm font-medium">New Password</label><input type="password" value={newPw} onChange={(e) => setNewPw(e.target.value)} className="input-field" minLength={8} required /></div>
            <div className="space-y-1.5"><label className="text-sm font-medium">Confirm New Password</label><input type="password" value={confPw} onChange={(e) => setConfPw(e.target.value)} className="input-field" required /></div>
            <button type="submit" disabled={savingPw} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 disabled:opacity-60">
              {savingPw && <Loader2 className="w-3.5 h-3.5 animate-spin" />}{savingPw ? "Updating…" : "Update Password"}
            </button>
          </form>
        </div>
      )}

      <div className="mt-6 bg-card rounded-2xl border border-red-200 dark:border-red-900/40 p-6">
        <h3 className="font-semibold text-red-600 mb-1">Sign Out</h3>
        <p className="text-sm text-muted-foreground mb-4">You will be redirected to the login page.</p>
        <button onClick={logout} className="flex items-center gap-2 px-4 py-2 rounded-xl border border-red-200 dark:border-red-800 text-red-600 text-sm font-medium hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors">
          <LogOut className="w-4 h-4" />Sign Out
        </button>
      </div>
    </div>
  );
}
