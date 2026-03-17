import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb/connect";
import { getCurrentUser } from "@/lib/auth";
import { inngest } from "@/lib/inngest/client";

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    const { url, name, type } = await req.json() as { url: string; name: string; type: string };

    if (!url || !name || !type) {
      return NextResponse.json({ error: "url, name, type required" }, { status: 400 });
    }

    const allowed = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
    if (!allowed.includes(type)) {
      return NextResponse.json({ error: "Unsupported file type" }, { status: 400 });
    }

    await connectDB();
    const { Receipt } = await import("@/lib/models/Receipt");

    const receipt = await Receipt.create({
      userId:   user._id,
      imageUrl: url,
      fileName: name,
      fileType: type,
      status:   "PENDING",
    });

    await inngest.send({
      name: "receipt/uploaded",
      data: { receiptId: String(receipt._id), userId: String(user._id), imageUrl: url },
    });

    return NextResponse.json({ receiptId: String(receipt._id), status: "PENDING" });
  } catch (err: any) {
    if (err.message === "Unauthenticated") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    console.error("Upload error:", err);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
