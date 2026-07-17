import type { NextRequest } from "next/server";

// Proxy to the Python simulation service (sim/server.py).
// Port comes from SIM_PORT in .env.local (default 8787).
const SIM_BASE = `http://127.0.0.1:${process.env.SIM_PORT ?? "8787"}`;

async function proxy(req: NextRequest, path: string[]) {
  const url = `${SIM_BASE}/${path.join("/")}`;
  const init: RequestInit = {
    method: req.method,
    headers: { "content-type": "application/json" },
    cache: "no-store",
    signal: AbortSignal.timeout(2500),
  };
  if (req.method !== "GET") init.body = await req.text();

  try {
    const res = await fetch(url, init);
    return new Response(await res.text(), {
      status: res.status,
      headers: { "content-type": "application/json" },
    });
  } catch {
    return Response.json({ ok: false, error: "sim_offline" }, { status: 503 });
  }
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  return proxy(req, (await params).path);
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  return proxy(req, (await params).path);
}
