import type { NextRequest } from "next/server";
import { db, Action } from "@/lib/db";

// GET  /api/actions/incident -> { ok, statuses: { "INC-2041": "ack", ... } }
// POST /api/actions/incident   { refId, status } -> upsert

const KINDS = new Set(["incident", "task"]);

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ kind: string }> }
) {
  const { kind } = await params;
  if (!KINDS.has(kind)) {
    return Response.json({ ok: false, error: "bad_kind" }, { status: 400 });
  }
  try {
    await db();
    const rows = await Action.find({ kind }).lean();
    const statuses: Record<string, string> = {};
    for (const r of rows as { refId: string; status: string }[]) {
      statuses[r.refId] = r.status;
    }
    return Response.json({ ok: true, statuses });
  } catch {
    return Response.json({ ok: false, error: "db_offline" }, { status: 503 });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ kind: string }> }
) {
  const { kind } = await params;
  if (!KINDS.has(kind)) {
    return Response.json({ ok: false, error: "bad_kind" }, { status: 400 });
  }
  try {
    const { refId, status } = await req.json();
    if (typeof refId !== "string" || typeof status !== "string") {
      return Response.json({ ok: false, error: "bad_body" }, { status: 400 });
    }
    await db();
    await Action.findOneAndUpdate(
      { kind, refId },
      { status },
      { upsert: true, new: true }
    );
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false, error: "db_offline" }, { status: 503 });
  }
}
