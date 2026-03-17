/**
 * lib/inngest/functions.ts
 * All model imports are lazy (inside step functions) to avoid
 * the mongoose.models undefined error in Next.js.
 */

import { inngest } from "./client";
import { connectDB } from "@/lib/mongodb/connect";
import { extractTextFromImage } from "@/lib/ocr";
import { extractReceiptData } from "@/lib/ai/extract";
import mongoose from "mongoose";

export const processReceipt = inngest.createFunction(
  { id: "process-receipt", name: "Process Uploaded Receipt", retries: 3 },
  { event: "receipt/uploaded" },
  async ({ event, step }) => {
    const { receiptId, imageUrl } = event.data as { receiptId: string; userId: string; imageUrl: string };

    // Step 1 — Mark PROCESSING
    await step.run("mark-processing", async () => {
      await connectDB();
      const { Receipt } = await import("@/lib/models/Receipt");
      await Receipt.findByIdAndUpdate(receiptId, { status: "PROCESSING" });
    });

    // Step 2 — OCR
    const rawText = await step.run("ocr", async () => {
      return await extractTextFromImage(imageUrl);
    });

    // Step 3 — AI extraction
    const extracted = await step.run("ai-extract", async () => {
      return await extractReceiptData(rawText);
    });

    // Step 4 — Duplicate check
    const duplicateId = await step.run("duplicate-check", async () => {
      if (!extracted.merchant || !extracted.total || !extracted.date) return null;

      await connectDB();
      const { Receipt } = await import("@/lib/models/Receipt");
      const receipt = await Receipt.findById(receiptId).lean();
      if (!receipt) return null;

      const date      = new Date(extracted.date);
      const dayBefore = new Date(date); dayBefore.setDate(dayBefore.getDate() - 1);
      const dayAfter  = new Date(date); dayAfter.setDate(dayAfter.getDate() + 1);

      const dup = await Receipt.findOne({
        _id:      { $ne: new mongoose.Types.ObjectId(receiptId) },
        userId:   receipt.userId,
        merchant: { $regex: new RegExp(`^${extracted.merchant}$`, "i") },
        date:     { $gte: dayBefore, $lte: dayAfter },
        total:    { $gte: extracted.total - 0.01, $lte: extracted.total + 0.01 },
        status:   "PROCESSED",
      }).lean();

      return dup ? String(dup._id) : null;
    });

    // Step 5 — Save to MongoDB
    await step.run("save", async () => {
      await connectDB();
      const { Receipt } = await import("@/lib/models/Receipt");
      await Receipt.findByIdAndUpdate(receiptId, {
        rawText,
        merchant:           extracted.merchant,
        date:               extracted.date ? new Date(extracted.date) : undefined,
        total:              extracted.total,
        tax:                extracted.tax,
        currency:           extracted.currency,
        paymentMethod:      extracted.paymentMethod,
        category:           extracted.category,
        categoryConfidence: extracted.categoryConfidence,
        items:              extracted.items,
        isDuplicate:        !!duplicateId,
        duplicateOfId:      duplicateId ? new mongoose.Types.ObjectId(duplicateId) : undefined,
        status:             "PROCESSED",
      });
    });

    return { receiptId, merchant: extracted.merchant, total: extracted.total, isDuplicate: !!duplicateId };
  }
);
