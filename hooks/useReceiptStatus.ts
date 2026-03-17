"use client";
import { useCallback, useEffect, useRef, useState } from "react";

export function useReceiptStatus(receiptId: string) {
  const [receipt, setReceipt] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const timer = useRef<NodeJS.Timeout | null>(null);

  const poll = useCallback(async () => {
    const res  = await fetch(`/api/receipts/${receiptId}`);
    const data = await res.json();
    setReceipt(data);
    setLoading(false);
    if (data.status === "PROCESSED" || data.status === "FAILED") {
      if (timer.current) clearInterval(timer.current);
    }
  }, [receiptId]);

  useEffect(() => {
    poll();
    timer.current = setInterval(poll, 3000);
    return () => { if (timer.current) clearInterval(timer.current); };
  }, [poll]);

  return { receipt, loading };
}
