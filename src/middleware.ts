import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const SECRET_KEY = new TextEncoder().encode(
  process.env.JWT_SECRET || "tradebridge-commercial-secure-jwt-key-32bytes-secret"
);

const COOKIE_NAME = "tradebridge_session";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(COOKIE_NAME)?.value;

  let session: { userId: string; role: "CUSTOMER" | "ADMIN" } | null = null;
  if (token) {
    try {
      const { payload } = await jwtVerify(token, SECRET_KEY);
      session = payload as unknown as { userId: string; role: "CUSTOMER" | "ADMIN" };
    } catch {
      session = null;
    }
  }

  // Auth pages redirect if already logged in
  if (session && (pathname === "/login" || pathname === "/register")) {
    if (session.role === "CUSTOMER") {
      return NextResponse.redirect(new URL("/customer/dashboard", request.url));
    } else if (session.role === "ADMIN") {
      return NextResponse.redirect(new URL("/admin/dashboard", request.url));
    }
  }

  // Customer routes protection
  if (pathname.startsWith("/customer")) {
    if (!session) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (session.role !== "CUSTOMER") {
      return NextResponse.redirect(new URL("/admin/dashboard", request.url));
    }
  }

  // Admin routes protection
  if (pathname.startsWith("/admin")) {
    if (!session) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (session.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/customer/dashboard", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/customer/:path*", "/admin/:path*", "/login", "/register"],
};
