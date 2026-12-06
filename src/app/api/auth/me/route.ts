import { NextRequest, NextResponse } from "next/server";
import {
  findUserById,
  SESSION_COOKIE_NAME,
  toPublicUser,
  updateUserById,
  verifySessionToken,
} from "@/lib/authStore";

export async function GET(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);
  if (!session) {
    return NextResponse.json({ user: null });
  }
  const user = await findUserById(session.id);
  if (!user) {
    return NextResponse.json({ user: null });
  }
  return NextResponse.json({ user: toPublicUser(user) });
}

export async function PATCH(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);
  if (!session) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }
  const body = (await req.json()) as {
    name?: string;
    phone?: string;
    savedAddress?: {
      addressLine1: string;
      landmark?: string;
      city: string;
      state: string;
      pincode: string;
    };
  };

  const patch: Record<string, unknown> = {};
  if (body.name?.trim()) patch.name = body.name.trim();
  if (body.phone !== undefined) patch.phone = body.phone.replace(/\D/g, "");
  if (body.savedAddress !== undefined) patch.savedAddress = body.savedAddress;

  const updated = await updateUserById(session.id, patch);
  if (!updated) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, user: toPublicUser(updated) });
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
