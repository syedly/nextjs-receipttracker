import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb/connect";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    const sp   = req.nextUrl.searchParams;

    const search   = sp.get("search")   ?? "";
    const category = sp.get("category") ?? "";
    const status   = sp.get("status")   ?? "";
    const dateFrom = sp.get("dateFrom") ?? "";
    const dateTo   = sp.get("dateTo")   ?? "";
    const page     = Math.max(1, parseInt(sp.get("page")  ?? "1"));
    const limit    = Math.min(50, parseInt(sp.get("limit") ?? "20"));
    const skip     = (page - 1) * limit;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const query: any = { userId: user._id };
    if (search) { query.$or = [{ merchant: { $regex: search, $options: "i" } }, { fileName: { $regex: search, $options: "i" } }]; }
    if (category && category !== "all") query.category = category;
    if (status   && status   !== "all") query.status   = status;
    if (dateFrom || dateTo) {
      query.date = {};
      if (dateFrom) query.date.$gte = new Date(dateFrom);
      if (dateTo)   query.date.$lte = new Date(dateTo);
    }

    await connectDB();
    const { Receipt } = await import("@/lib/models/Receipt");

    const [receipts, total] = await Promise.all([
      Receipt.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Receipt.countDocuments(query),
    ]);

    const data = receipts.map((r) => ({
      ...r,
      _id:           String(r._id),
      userId:        String(r.userId),
      duplicateOfId: r.duplicateOfId ? String(r.duplicateOfId) : undefined,
      items:         (r.items ?? []).map((i) => ({ ...i, _id: i._id ? String(i._id) : undefined })),
    }));

    return NextResponse.json({ data, total, page, limit, totalPages: Math.ceil(total / limit) });
  } catch (err: any) {
    if (err.message === "Unauthenticated") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    console.error("Receipts error:", err);
    return NextResponse.json({ error: "Failed to fetch receipts" }, { status: 500 });
  }
}
