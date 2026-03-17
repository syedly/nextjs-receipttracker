/**
 * lib/models/Receipt.ts
 * Safe Mongoose model registration.
 */

import mongoose, { Document, Schema, Model } from "mongoose";

// ── ReceiptItem (embedded sub-document) ──────────────────────
export interface IReceiptItem {
  _id?: mongoose.Types.ObjectId;
  name: string;
  price: number;
  quantity: number;
}

const ReceiptItemSchema = new Schema<IReceiptItem>({
  name:     { type: String, required: true },
  price:    { type: Number, required: true },
  quantity: { type: Number, default: 1 },
});

// ── Receipt ───────────────────────────────────────────────────
export type ReceiptStatus = "PENDING" | "PROCESSING" | "PROCESSED" | "FAILED";

export interface IReceipt extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  imageUrl: string;
  fileName: string;
  fileType: string;
  merchant?: string;
  date?: Date;
  total?: number;
  tax?: number;
  currency: string;
  paymentMethod?: string;
  rawText?: string;
  category: string;
  categoryConfidence?: number;
  items: IReceiptItem[];
  status: ReceiptStatus;
  errorMessage?: string;
  isDuplicate: boolean;
  duplicateOfId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const ReceiptSchema = new Schema<IReceipt>(
  {
    userId:   { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    imageUrl: { type: String, required: true },
    fileName: { type: String, required: true },
    fileType: { type: String, required: true },
    merchant:      { type: String },
    date:          { type: Date },
    total:         { type: Number },
    tax:           { type: Number },
    currency:      { type: String, default: "USD" },
    paymentMethod: { type: String },
    rawText:       { type: String },
    category:           { type: String, default: "Other" },
    categoryConfidence: { type: Number },
    items:         { type: [ReceiptItemSchema], default: [] },
    status:        { type: String, enum: ["PENDING","PROCESSING","PROCESSED","FAILED"], default: "PENDING" },
    errorMessage:  { type: String },
    isDuplicate:   { type: Boolean, default: false },
    duplicateOfId: { type: Schema.Types.ObjectId },
  },
  { timestamps: true }
);

ReceiptSchema.index({ userId: 1, createdAt: -1 });
ReceiptSchema.index({ userId: 1, status: 1 });
ReceiptSchema.index({ userId: 1, category: 1 });
ReceiptSchema.index({ userId: 1, date: -1 });

function getReceiptModel(): Model<IReceipt> {
  if (mongoose.models && mongoose.models.Receipt) {
    return mongoose.models.Receipt as Model<IReceipt>;
  }
  return mongoose.model<IReceipt>("Receipt", ReceiptSchema);
}

export const Receipt = getReceiptModel();
