import { NextRequest, NextResponse } from "next/server";
import {
  findUserById,
  readUsers,
  SESSION_COOKIE_NAME,
  toPublicUser,
  verifySessionToken,
  writeUsers,
} from "@/lib/authStore";

export async function GET(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);
  if (!session) {
    return NextResponse.json({ user: null });
  }
  const user = findUserById(session.id);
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

  const users = readUsers();
  const idx = users.findIndex((u) => u.id === session.id);
  if (idx === -1) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  users[idx] = {
    ...users[idx],
    name: body.name?.trim() || users[idx].name,
    phone: body.phone !== undefined ? body.phone.replace(/\D/g, "") : users[idx].phone,
    savedAddress: body.savedAddress ?? users[idx].savedAddress,
  };
  writeUsers(users);
  return NextResponse.json({ ok: true, user: toPublicUser(users[idx]) });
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
