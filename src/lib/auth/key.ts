const DEFAULT_SESSION_SECRET = "tradebridge-commercial-secure-jwt-key-32bytes-secret";

export function sessionKey() {
  const secret = process.env.JWT_SECRET || DEFAULT_SESSION_SECRET;
  return new TextEncoder().encode(secret);
}
