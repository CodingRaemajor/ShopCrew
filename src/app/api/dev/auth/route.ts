import { NextResponse } from "next/server";
import {
  DEV_COOKIE_NAME,
  getDevPasscode,
  isDevAuthorized,
  signDevToken,
} from "@/lib/auth/devAuth";

export const dynamic = "force-dynamic";

export async function GET() {
  const unlocked = await isDevAuthorized();
  return NextResponse.json({ unlocked });
}

export async function POST(request: Request) {
  try {
    const { passcode } = await request.json();
    const expected = getDevPasscode();

    if (!expected || typeof passcode !== "string" || passcode.trim() !== expected) {
      return NextResponse.json(
        { error: "Invalid passcode. Please enter the correct authorization code." },
        { status: 401 }
      );
    }

    const token = await signDevToken();
    const response = NextResponse.json({ success: true, unlocked: true });

    response.cookies.set({
      name: DEV_COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 12,
    });

    return response;
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ success: true, unlocked: false });
  response.cookies.set({
    name: DEV_COOKIE_NAME,
    value: "",
    httpOnly: true,
    path: "/",
    maxAge: 0,
  });
  return response;
}
