import { NextRequest, NextResponse } from "next/server";
import { handleRpc, type JsonRpcRequest } from "@/lib/mcp";
import { verifyAccessToken } from "@/lib/oauth";

export const runtime = "nodejs";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
  "Access-Control-Allow-Headers": "content-type, authorization, mcp-protocol-version",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS });
}

export async function GET(req: NextRequest) {
  const origin = new URL(req.url).origin;
  return NextResponse.json(
    {
      name: "cortex",
      transport: "streamable-http",
      endpoint: `${origin}/api/mcp`,
      oauth: {
        resource: `${origin}/api/mcp`,
        authorization_servers: [origin],
      },
    },
    { headers: CORS }
  );
}

export async function POST(req: NextRequest) {
  const auth = req.headers.get("authorization") ?? "";
  const token = auth.toLowerCase().startsWith("bearer ") ? auth.slice(7) : null;
  const claims = token ? verifyAccessToken(token) : null;

  // Unauthenticated callers get a 401 with the discovery header, which is what
  // MCP clients use to start the OAuth flow.
  if (!claims) {
    const origin = new URL(req.url).origin;
    return NextResponse.json(
      { error: "unauthorized", error_description: "Connect Cortex to continue." },
      {
        status: 401,
        headers: {
          ...CORS,
          "WWW-Authenticate": `Bearer resource_metadata="${origin}/.well-known/oauth-protected-resource"`,
        },
      }
    );
  }

  let body: JsonRpcRequest | JsonRpcRequest[];
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, { headers: CORS });
  }

  if (Array.isArray(body)) {
    const out = body.map(handleRpc).filter(Boolean);
    return NextResponse.json(out, { headers: CORS });
  }

  const res = handleRpc(body);
  if (res === null) return new NextResponse(null, { status: 202, headers: CORS });
  return NextResponse.json(res, { headers: CORS });
}
