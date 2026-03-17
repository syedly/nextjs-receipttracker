import ReceiptDetailClient from "@/components/receipts/ReceiptDetailClient";
export default function ReceiptDetailPage({ params }: { params: { id: string } }) {
  return <ReceiptDetailClient receiptId={params.id} />;
}
