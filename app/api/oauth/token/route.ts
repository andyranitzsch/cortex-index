import { NextRequest, NextResponse } from "next/server";
import { checkPkce, issue, verify } from "@/lib/oauth";

export const runtime = "nodejs";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type, authorization",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS });
}

export async function POST(req: NextRequest) {
  let grantType = "";
  let code = "";
  let verifier = "";
  let clientId = "";
  let redirectUri = "";

  const ct = req.headers.get("content-type") ?? "";
  if (ct.includes("application/json")) {
    const body = await req.json().catch(() => ({} as any));
    grantType = body.grant_type ?? "";
    code = body.code ?? "";
    verifier = body.code_verifier ?? "";
    clientId = body.client_id ?? "";
    redirectUri = body.redirect_uri ?? "";
  } else {
    const form = await req.formData();
    grantType = String(form.get("grant_type") ?? "");
    code = String(form.get("code") ?? "");
    verifier = String(form.get("code_verifier") ?? "");
    clientId = String(form.get("client_id") ?? "");
    redirectUri = String(form.get("redirect_uri") ?? "");
  }

  if (grantType !== "authorization_code") {
    return NextResponse.json({ error: "unsupported_grant_type" }, { status: 400, headers: CORS });
  }

  const claims = verify(code);
  if (!claims || claims.typ !== "code") {
    return NextResponse.json({ error: "invalid_grant" }, { status: 400, headers: CORS });
  }
  if (claims.redirect_uri && redirectUri && claims.redirect_uri !== redirectUri) {
    return NextResponse.json({ error: "invalid_grant", error_description: "redirect_uri mismatch" }, { status: 400, headers: CORS });
  }
  if (claims.code_challenge && !checkPkce(verifier, claims.code_challenge)) {
    return NextResponse.json({ error: "invalid_grant", error_description: "PKCE verification failed" }, { status: 400, headers: CORS });
  }

  const accessToken = issue({
    typ: "token",
    sub: claims.sub,
    client_id: claims.client_id || clientId,
    scope: claims.scope,
    ttlSeconds: 3600,
  });

  return NextResponse.json(
    { access_token: accessToken, token_type: "Bearer", expires_in: 3600, scope: claims.scope },
    { headers: CORS }
  );
}
