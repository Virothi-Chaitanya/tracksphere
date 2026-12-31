import { NextRequest, NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  hashPassword,
  logAudit,
  signSession,
  store,
  verifyPassword,
  verifySession,
} from "@/lib/server-store";

export async function GET(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySession(token);
  if (!session) return NextResponse.json({ authenticated: false }, { status: 200 });
  return NextResponse.json({ authenticated: true, user: session });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const action = String(body.action || "");

  if (action === "logout") {
    const res = NextResponse.json({ ok: true });
    res.cookies.delete(SESSION_COOKIE_NAME);
    return res;
  }

  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  if (!email.includes("@") || password.length < 8) {
    return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });
  }

  if (action === "register") {
    if (store.users.has(email)) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }
    const fullName = String(body.fullName || email.split("@")[0]).slice(0, 80);
    store.users.set(email, {
      id: `usr-${Date.now()}`,
      email,
      fullName,
      passwordHash: hashPassword(password),
      role: "personal",
      mfaEnabled: false,
      createdAt: new Date().toISOString(),
    });
    logAudit(email, "auth.registered", "Free account created (sandbox)");
    const token = signSession({ email, role: "personal", fullName });
    const res = NextResponse.json({ ok: true, user: { email, fullName, role: "personal" } });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24,
    });
    return res;
  }

  if (action === "login") {
    const user = store.users.get(email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }
    logAudit(email, "auth.login", "Session started");
    const token = signSession({ email: user.email, role: user.role, fullName: user.fullName });
    const res = NextResponse.json({ ok: true, user: { email: user.email, fullName: user.fullName, role: user.role } });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24,
    });
    return res;
  }

  return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
}
