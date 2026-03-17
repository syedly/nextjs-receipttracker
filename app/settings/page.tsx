import { redirect } from "next/navigation";
import { getCurrentUserOrNull } from "@/lib/auth";
import Sidebar from "@/components/dashboard/Sidebar";
import SettingsClient from "@/components/dashboard/SettingsClient";

export default async function SettingsPage() {
  const user = await getCurrentUserOrNull();
  if (!user) redirect("/login");
  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <SettingsClient user={{ id: String((user as any)._id), name: user.name, email: user.email }} />
      </main>
    </div>
  );
}
