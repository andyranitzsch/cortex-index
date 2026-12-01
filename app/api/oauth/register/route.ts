import { NextRequest, NextResponse } from "next/server";

// Dynamic client registration (RFC 7591). Clients are not persisted: the client_id
// is derived from the redirect URI, which is all the token endpoint needs to check.
export async function POST(req: NextRequest) {
  let body: any = {};
  try { body = await req.json(); } catch { /* empty body is allowed */ }
  const redirectUris: string[] = Array.isArray(body.redirect_uris) ? body.redirect_uris : [];
  if (!redirectUris.length) {
    return NextResponse.json({ error: "invalid_redirect_uri" }, { status: 400 });
  }
  const clientId = "cortex-" + Buffer.from(redirectUris[0]).toString("base64url").slice(0, 24);
  return NextResponse.json({
    client_id: clientId,
    client_id_issued_at: Math.floor(Date.now() / 1000),
    redirect_uris: redirectUris,
    token_endpoint_auth_method: "none",
    grant_types: ["authorization_code"],
    response_types: ["code"],
    scope: "cortex:score",
  }, { status: 201, headers: { "Access-Control-Allow-Origin": "*" } });
}
