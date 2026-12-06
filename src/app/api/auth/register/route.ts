import { NextRequest, NextResponse } from "next/server";
import {
  createSessionToken,
  createUser,
  findUserByEmail,
  hashPassword,
  SESSION_COOKIE_NAME,
  toPublicUser,
  UserAccount,
} from "@/lib/authStore";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      phone?: string;
      password?: string;
    };

    const name = body.name?.trim() || "";
    const email = body.email?.trim().toLowerCase() || "";
    const phone = (body.phone || "").replace(/\D/g, "");
    const password = body.password || "";

    if (name.length < 2) {
      return NextResponse.json(
        { error: "Please enter your full name." },
        { status: 400 }
      );
    }
    if (!email.includes("@")) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }
    if (await findUserByEmail(email)) {
      return NextResponse.json(
        { error: "An account with this email already exists. Please sign in." },
        { status: 409 }
      );
    }

    const newUser: UserAccount = {
      id: `usr-${Date.now().toString(36)}`,
      name,
      email,
      phone,
      role: "customer",
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    };

    await createUser(newUser);

    const pub = toPublicUser(newUser);
    const token = createSessionToken(pub);
    const res = NextResponse.json({ ok: true, user: pub }, { status: 201 });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: req.nextUrl.protocol === "https:",
      path: "/",
      maxAge: 60 * 60 * 24 * 14,
    });
    return res;
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json(
      { error: "Unable to create account right now." },
      { status: 500 }
    );
  }
}
