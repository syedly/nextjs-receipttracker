import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb/connect";
import { getCurrentUser } from "@/lib/auth";

type Params = { params: { id: string } };

function serialize(r: any) {
  return {
    ...r,
    _id:           String(r._id),
    userId:        String(r.userId),
    duplicateOfId: r.duplicateOfId ? String(r.duplicateOfId) : undefined,
    items:         (r.items ?? []).map((i: any) => ({ ...i, _id: i._id ? String(i._id) : undefined })),
  };
}

export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const user = await getCurrentUser();
    await connectDB();
    const { Receipt } = await import("@/lib/models/Receipt");
    const receipt = await Receipt.findOne({ _id: params.id, userId: user._id }).lean();
    if (!receipt) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(serialize(receipt));
  } catch (err: any) {
    if (err.message === "Unauthenticated") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    const user = await getCurrentUser();
    await connectDB();
    const { Receipt } = await import("@/lib/models/Receipt");

    const existing = await Receipt.findOne({ _id: params.id, userId: user._id });
    if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const body = await req.json();
    const { merchant, date, total, tax, currency, category, paymentMethod, items } = body;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const update: any = {};
    if (merchant      !== undefined) update.merchant      = merchant;
    if (date          !== undefined) update.date          = date ? new Date(date) : null;
    if (total         !== undefined) update.total         = total;
    if (tax           !== undefined) update.tax           = tax;
    if (currency      !== undefined) update.currency      = currency;
    if (category      !== undefined) update.category      = category;
    if (paymentMethod !== undefined) update.paymentMethod = paymentMethod;
    if (Array.isArray(items))        update.items         = items;

    const updated = await Receipt.findByIdAndUpdate(params.id, update, { new: true }).lean();
    return NextResponse.json(serialize(updated));
  } catch (err: any) {
    if (err.message === "Unauthenticated") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    const user = await getCurrentUser();
    await connectDB();
    const { Receipt } = await import("@/lib/models/Receipt");
    const existing = await Receipt.findOne({ _id: params.id, userId: user._id });
    if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
    await Receipt.findByIdAndDelete(params.id);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    if (err.message === "Unauthenticated") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}
