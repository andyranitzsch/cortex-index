import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const origin = new URL(req.url).origin;
  return NextResponse.json(
    {
      resource: `${origin}/api/mcp`,
      authorization_servers: [origin],
      scopes_supported: ["cortex:score"],
      bearer_methods_supported: ["header"],
      resource_documentation: `${origin}/method`,
    },
    { headers: { "Access-Control-Allow-Origin": "*" } }
  );
}
