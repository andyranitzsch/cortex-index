import { NextRequest, NextResponse } from "next/server";
import { issue } from "@/lib/oauth";

export const runtime = "nodejs";

const REQUIRED = ["response_type", "client_id", "redirect_uri", "code_challenge"] as const;

function consentPage(params: URLSearchParams, origin: string, error?: string) {
  const hidden = [...params.entries()]
    .map(([k, v]) => `<input type="hidden" name="${escapeAttr(k)}" value="${escapeAttr(v)}">`)
    .join("");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Connect Cortex</title>
<style>
:root{color-scheme:dark}
body{margin:0;background:#08090A;color:#EDEEF0;font:15px/1.5 Inter,system-ui,sans-serif;display:grid;place-items:center;min-height:100vh}
.card{width:min(440px,92vw);border:1px solid rgba(255,255,255,.08);background:linear-gradient(180deg,rgba(255,255,255,.04),rgba(255,255,255,.01));border-radius:16px;padding:28px}
h1{font-size:20px;margin:0 0 6px;letter-spacing:-.02em}
p{color:#8A8F98;margin:0 0 18px;font-size:13.5px}
ul{list-style:none;padding:0;margin:0 0 22px}
li{display:flex;gap:10px;padding:10px 0;border-top:1px solid rgba(255,255,255,.06);font-size:13px;color:#C8CBD1}
li b{color:#EDEEF0;font-weight:500}
.dot{width:6px;height:6px;border-radius:99px;background:#8B5CF6;margin-top:7px;flex:none}
.row{display:flex;gap:10px}
button{flex:1;padding:11px 14px;border-radius:10px;font:inherit;cursor:pointer;border:1px solid rgba(255,255,255,.1)}
.allow{background:#EDEEF0;color:#08090A;border-color:transparent;font-weight:600}
.deny{background:transparent;color:#EDEEF0}
.err{color:#F87171;font-size:13px;margin-bottom:14px}
.foot{margin-top:16px;font-size:11px;color:#6E747E}
</style></head><body><div class="card">
<h1>Connect Cortex</h1>
<p>An AI agent wants to score conversations with Cortex. It will be able to send text you are already looking at.</p>
${error ? `<div class="err">${error}</div>` : ""}
<ul>
<li><span class="dot"></span><span><b>Score a conversation.</b> Room for the transcript you are discussing.</span></li>
<li><span class="dot"></span><span><b>Read the result.</b> Dimensions and the index, nothing else.</span></li>
<li><span class="dot"></span><span><b>No history access.</b> Cortex cannot read your past chats.</span></li>
</ul>
<form method="post" action="${origin}/api/oauth/authorize">${hidden}
<div class="row"><button class="deny" name="decision" value="deny">Cancel</button>
<button class="allow" name="decision" value="allow">Allow</button></div>
</form>
<div class="foot">Issued by ${origin.replace("https://", "")}. Tokens expire in one hour.</div>
</div></body></html>`;
}

const escapeAttr = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const params = url.searchParams;
  const missing = REQUIRED.filter((k) => !params.get(k));
  if (missing.length) {
    return new NextResponse(`Missing ${missing.join(", ")}`, { status: 400 });
  }
  if (params.get("response_type") !== "code") {
    return new NextResponse("Only response_type=code is supported", { status: 400 });
  }
  if (params.get("code_challenge_method") && params.get("code_challenge_method") !== "S256") {
    return new NextResponse("Only S256 PKCE is supported", { status: 400 });
  }
  return new NextResponse(consentPage(params, url.origin), {
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

export async function POST(req: NextRequest) {
  const origin = new URL(req.url).origin;
  const form = await req.formData();
  const params = new URLSearchParams();
  for (const [k, v] of form.entries()) {
    if (typeof v === "string") params.set(k, v);
  }

  const redirectUri = params.get("redirect_uri") ?? "";
  const state = params.get("state");
  if (!redirectUri) return new NextResponse("missing redirect_uri", { status: 400 });

  if (params.get("decision") !== "allow") {
    const back = new URL(redirectUri);
    back.searchParams.set("error", "access_denied");
    if (state) back.searchParams.set("state", state);
    return NextResponse.redirect(back);
  }

  const code = issue({
    typ: "code",
    sub: "user",
    client_id: params.get("client_id") ?? "unknown",
    scope: params.get("scope") ?? "cortex:score",
    code_challenge: params.get("code_challenge") ?? undefined,
    code_challenge_method: params.get("code_challenge_method") ?? "S256",
    redirect_uri: redirectUri,
    ttlSeconds: 300,
  });

  const back = new URL(redirectUri);
  back.searchParams.set("code", code);
  if (state) back.searchParams.set("state", state);
  return NextResponse.redirect(back);
}
