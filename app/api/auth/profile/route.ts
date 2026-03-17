import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb/connect";
import { getCurrentUser, signToken, setAuthCookie } from "@/lib/auth";

const Schema = z.object({
  name:  z.string().min(2).optional(),
  email: z.string().email().optional(),
});

export async function PATCH(req: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    const body        = await req.json();
    const parsed      = Schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0]?.message }, { status: 400 });
    }

    const { name, email } = parsed.data;
    await connectDB();
    const { User } = await import("@/lib/models/User");

    if (email && email !== currentUser.email) {
      const exists = await User.findOne({ email: email.toLowerCase() });
      if (exists) return NextResponse.json({ error: "Email already in use" }, { status: 409 });
    }

    const updated = await User.findByIdAndUpdate(
      currentUser._id,
      { ...(name && { name }), ...(email && { email: email.toLowerCase() }) },
      { new: true }
    );
    if (!updated) return NextResponse.json({ error: "User not found" }, { status: 404 });

    const token = await signToken({ userId: String(updated._id), email: updated.email, name: updated.name });
    setAuthCookie(token);

    return NextResponse.json({ user: { id: String(updated._id), name: updated.name, email: updated.email } });
  } catch (err: any) {
    if (err.message === "Unauthenticated") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}
