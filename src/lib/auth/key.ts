export function sessionKey() {
  const secret = process.env.JWT_SECRET || (process.env.NODE_ENV !== "production" ? "local-shopcrew-development-only" : "");
  if (!secret) throw new Error("Configure JWT_SECRET before starting production authentication.");
  return new TextEncoder().encode(secret);
}
