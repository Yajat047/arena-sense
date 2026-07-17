import type { NextRequest } from "next/server";
import { db, ScenarioRun } from "@/lib/db";

// GET  /api/scenarios -> { ok, runs: [...last 5] }
// POST /api/scenarios   { type, zone, duration, weather, result } -> save

export async function GET() {
  try {
    await db();
    const runs = await ScenarioRun.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();
    return Response.json({ ok: true, runs });
  } catch {
    return Response.json({ ok: false, error: "db_offline" }, { status: 503 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    await db();
    await ScenarioRun.create({
      type: body.type,
      zone: body.zone,
      duration: body.duration,
      weather: body.weather,
      result: body.result,
    });
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false, error: "db_offline" }, { status: 503 });
  }
}
