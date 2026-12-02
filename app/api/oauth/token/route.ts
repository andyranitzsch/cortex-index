import { NextRequest, NextResponse } from "next/server";
import { checkPkce, issueAccessToken, issueRefreshToken, verify, verifyRefreshToken } from "@/lib/oauth";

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
  let refresh = "";

  const ct = req.headers.get("content-type") ?? "";
  if (ct.includes("application/json")) {
    const body = await req.json().catch(() => ({} as any));
    grantType = body.grant_type ?? "";
    code = body.code ?? "";
    verifier = body.code_verifier ?? "";
    clientId = body.client_id ?? "";
    redirectUri = body.redirect_uri ?? "";
    refresh = body.refresh_token ?? "";
  } else {
    const form = await req.formData();
    grantType = String(form.get("grant_type") ?? "");
    code = String(form.get("code") ?? "");
    verifier = String(form.get("code_verifier") ?? "");
    clientId = String(form.get("client_id") ?? "");
    redirectUri = String(form.get("redirect_uri") ?? "");
    refresh = String(form.get("refresh_token") ?? "");
  }

  if (grantType === "refresh_token") {
    const current = verifyRefreshToken(refresh);
    if (!current) {
      return NextResponse.json({ error: "invalid_grant" }, { status: 400, headers: CORS });
    }
    const base = { sub: current.sub, client_id: current.client_id, scope: current.scope };
    // Stateless tokens: the refresh token is reused, not rotated. Rotation would need
    // a revocation store to make the old one fail, and there is no database here.
    return NextResponse.json(
      {
        access_token: issueAccessToken(base),
        token_type: "Bearer",
        expires_in: 3600,
        refresh_token: refresh,
        scope: current.scope,
      },
      { headers: CORS }
    );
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

  const base = { sub: claims.sub, client_id: claims.client_id || clientId, scope: claims.scope };
  return NextResponse.json(
    {
      access_token: issueAccessToken(base),
      token_type: "Bearer",
      expires_in: 3600,
      refresh_token: issueRefreshToken(base),
      scope: claims.scope,
    },
    { headers: CORS }
  );
}
