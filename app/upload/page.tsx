import { redirect } from "next/navigation";
import { getCurrentUserOrNull } from "@/lib/auth";
import Sidebar from "@/components/dashboard/Sidebar";
import UploadPageClient from "@/components/receipts/UploadPageClient";

export default async function UploadPage() {
  const user = await getCurrentUserOrNull();
  if (!user) redirect("/login");
  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      <main className="flex-1 overflow-y-auto"><UploadPageClient /></main>
    </div>
  );
}
