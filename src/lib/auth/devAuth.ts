import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

import { sessionKey } from "./key";

export const DEV_COOKIE_NAME = "tradebridge_dev_auth";

export function getDevPasscode(): string {
  return process.env.DEV_HUB_PASSCODE || (process.env.NODE_ENV === "production" ? "" : "4239");
}

export async function signDevToken(): Promise<string> {
  return new SignJWT({ devAuthorized: true })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("12h")
    .sign(sessionKey());
}

export async function isDevAuthorized(): Promise<boolean> {
  const cookieStore = cookies();
  const token = cookieStore.get(DEV_COOKIE_NAME)?.value;
  if (!token) return false;

  try {
    const { payload } = await jwtVerify(token, sessionKey());
    return Boolean(payload.devAuthorized);
  } catch {
    return false;
  }
}
