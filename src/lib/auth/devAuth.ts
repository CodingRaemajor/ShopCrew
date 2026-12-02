import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const SECRET_KEY = new TextEncoder().encode(
  process.env.JWT_SECRET || "tradebridge-commercial-secure-jwt-key-32bytes-secret"
);

export const DEV_COOKIE_NAME = "tradebridge_dev_auth";

export function getDevPasscode(): string {
  return process.env.DEV_HUB_PASSCODE || "4239";
}

export async function signDevToken(): Promise<string> {
  return new SignJWT({ devAuthorized: true })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("12h")
    .sign(SECRET_KEY);
}

export async function isDevAuthorized(): Promise<boolean> {
  const cookieStore = cookies();
  const token = cookieStore.get(DEV_COOKIE_NAME)?.value;
  if (!token) return false;

  try {
    const { payload } = await jwtVerify(token, SECRET_KEY);
    return Boolean(payload.devAuthorized);
  } catch {
    return false;
  }
}
