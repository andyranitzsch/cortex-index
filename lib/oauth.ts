import crypto from "node:crypto";

// Minimal, stateless OAuth 2.1 authorization server for the MCP connector.
// Codes and tokens are HMAC-signed blobs, so no database is needed. The secret
// lives in CORTEX_OAUTH_SECRET; if it is missing the server refuses to issue tokens
// rather than silently using a guessable key.

const SECRET = process.env.CORTEX_OAUTH_SECRET ?? "";

export type Claims = {
  typ: "code" | "token" | "refresh";
  sub: string;
  client_id: string;
  scope: string;
  exp: number;
  code_challenge?: string;
  code_challenge_method?: string;
  redirect_uri?: string;
};

function b64url(buf: Buffer | string): string {
  return Buffer.from(buf).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function sign(payload: string): string {
  return b64url(crypto.createHmac("sha256", SECRET).update(payload).digest());
}

export function issue(claims: Omit<Claims, "exp"> & { ttlSeconds?: number }): string {
  if (!SECRET) throw new Error("CORTEX_OAUTH_SECRET is not configured");
  const { ttlSeconds = 600, ...rest } = claims;
  const body: Claims = { ...rest, exp: Math.floor(Date.now() / 1000) + ttlSeconds };
  const payload = b64url(JSON.stringify(body));
  return `${payload}.${sign(payload)}`;
}

export function verify(token: string): Claims | null {
  if (!SECRET || !token.includes(".")) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = sign(payload);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const claims = JSON.parse(Buffer.from(payload.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString()) as Claims;
    if (claims.exp * 1000 < Date.now()) return null;
    return claims;
  } catch {
    return null;
  }
}

export const ACCESS_TTL = 3600;
export const REFRESH_TTL = 60 * 60 * 24 * 30;

export function issueAccessToken(claims: Pick<Claims, "sub" | "client_id" | "scope">): string {
  return issue({ typ: "token", ...claims, ttlSeconds: ACCESS_TTL });
}

export function issueRefreshToken(claims: Pick<Claims, "sub" | "client_id" | "scope">): string {
  return issue({ typ: "refresh", ...claims, ttlSeconds: REFRESH_TTL });
}

export function verifyRefreshToken(token: string): Claims | null {
  const claims = verify(token);
  return claims && claims.typ === "refresh" ? claims : null;
}

export function verifyAccessToken(token: string): Claims | null {
  const claims = verify(token);
  return claims && claims.typ === "token" ? claims : null;
}

// S256 only. Plain PKCE is not accepted.
export function checkPkce(verifier: string, challenge: string): boolean {
  const digest = crypto.createHash("sha256").update(verifier).digest();
  return b64url(digest) === challenge;
}

export const SCOPES = ["cortex:score"];
