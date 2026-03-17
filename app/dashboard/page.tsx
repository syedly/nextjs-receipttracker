import { redirect } from "next/navigation";
import { getCurrentUserOrNull } from "@/lib/auth";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import StatsCards from "@/components/dashboard/StatsCards";
import RecentReceipts from "@/components/dashboard/RecentReceipts";
import QuickUploadZone from "@/components/receipts/QuickUploadZone";

export default async function DashboardPage() {
  const user = await getCurrentUserOrNull();
  if (!user) redirect("/login");
  return (
    <div className="page-enter">
      <DashboardHeader />
      <div className="p-6 lg:p-8 space-y-8">
        <StatsCards />
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2"><RecentReceipts /></div>
          <div><QuickUploadZone /></div>
        </div>
      </div>
    </div>
  );
}
