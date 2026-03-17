"use client";
import ReceiptUploader from "./ReceiptUploader";
import { Upload, Info } from "lucide-react";

export default function UploadPageClient() {
  return (
    <div className="page-enter p-6 lg:p-10 max-w-2xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center"><Upload className="w-4 h-4 text-primary" /></div>
          <h1 className="text-2xl font-bold">Upload Receipts</h1>
        </div>
        <p className="text-muted-foreground text-sm">AI will automatically extract merchant, total, tax, and line items.</p>
      </div>
      <ReceiptUploader />
      <div className="mt-6 p-4 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/40">
        <div className="flex items-start gap-2.5">
          <Info className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
            <p className="font-semibold">Tips for best results</p>
            <ul className="text-xs space-y-0.5 text-blue-600 dark:text-blue-400">
              <li>• Ensure receipt is fully visible and not blurry</li>
              <li>• Good lighting improves AI accuracy</li>
              <li>• PDFs from email receipts work great too</li>
              <li>• Processing takes 10–30 seconds per receipt</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
