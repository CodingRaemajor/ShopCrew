import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

import { sessionKey } from "./key";

export const COOKIE_NAME = "tradebridge_session";

export interface SessionPayload {
  userId: string;
  email: string;
  role: "CUSTOMER" | "ADMIN";
  name: string;
}

export async function signToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(sessionKey());
}

export async function verifyToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, sessionKey());
    if (typeof payload.userId !== "string" || !payload.userId || typeof payload.name !== "string" ||
        typeof payload.email !== "string" || (payload.role !== "CUSTOMER" && payload.role !== "ADMIN")) return null;
    return { userId: payload.userId, role: payload.role, email: payload.email, name: payload.name };
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyToken(token);
}

export async function getCurrentUser() {
  const session = await getSession();
  if (!session) return null;

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      include: {
        storeProfile: {
          include: {
            locations: true,
          },
        },
        providerProfile: {
          include: {
            trades: true,
            technicians: true,
          },
        },
      },
    });

    return user;
  } catch (error) {
    console.error("getCurrentUser error:", error);
    return null;
  }
}
