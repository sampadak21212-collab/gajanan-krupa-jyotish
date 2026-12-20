import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { readStoreAsync } from "@/lib/store";
import {
  checkLoginRateLimit,
  createSessionToken,
  resetLoginRateLimit,
  setAdminSessionCookie,
  verifyPassword,
} from "@/lib/auth";

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Enter valid email and password." }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase();
    if (!checkLoginRateLimit(email)) {
      return NextResponse.json(
        { error: "Too many attempts. Please wait 15 minutes." },
        { status: 429 }
      );
    }

    const store = await readStoreAsync();
    const admin = store.admins.find(
      (a) => a.email.toLowerCase() === email && a.active
    );

    if (!admin || !verifyPassword(parsed.data.password, admin.passwordHash)) {
      return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
    }

    resetLoginRateLimit(email);
    const token = createSessionToken({
      userId: admin.id,
      email: admin.email,
      name: admin.name,
      role: admin.role,
    });
    await setAdminSessionCookie(token);

    return NextResponse.json({
      user: { id: admin.id, name: admin.name, email: admin.email, role: admin.role },
    });
  } catch {
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}
