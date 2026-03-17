import { redirect } from "next/navigation";
import { getCurrentUserOrNull } from "@/lib/auth";
import Sidebar from "@/components/dashboard/Sidebar";
import AnalyticsPageClient from "@/components/analytics/AnalyticsPageClient";

export default async function AnalyticsPage() {
  const user = await getCurrentUserOrNull();
  if (!user) redirect("/login");
  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      <main className="flex-1 overflow-y-auto"><AnalyticsPageClient /></main>
    </div>
  );
}
