import mongoose from "mongoose";

/**
 * Cached Mongoose connection (survives Next.js hot reloads).
 * Throws quickly when MONGODB_URI is missing or Atlas is unreachable —
 * API routes catch this and return 503 so the UI can fall back locally.
 */

const uri = process.env.MONGODB_URI;

interface Cached {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

const globalWithCache = global as typeof globalThis & { _mongoose?: Cached };
const cached: Cached = globalWithCache._mongoose ?? {
  conn: null,
  promise: null,
};
globalWithCache._mongoose = cached;

export async function db(): Promise<typeof mongoose> {
  if (!uri) throw new Error("MONGODB_URI not configured");
  if (cached.conn) return cached.conn;
  cached.promise ??= mongoose.connect(uri, {
    serverSelectionTimeoutMS: 4000,
    dbName: "arenasense",
  });
  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null; // allow retry on next request
    throw e;
  }
  return cached.conn;
}

// ── models ─────────────────────────────────────────────────────────────

/** Generic action state: incident ack/escalate, task accept/complete. */
const actionSchema = new mongoose.Schema(
  {
    kind: { type: String, required: true, enum: ["incident", "task"] },
    refId: { type: String, required: true },
    status: { type: String, required: true },
  },
  { timestamps: true }
);
actionSchema.index({ kind: 1, refId: 1 }, { unique: true });

export const Action =
  mongoose.models.Action ?? mongoose.model("Action", actionSchema);

/** Saved scenario simulator runs. */
const scenarioRunSchema = new mongoose.Schema(
  {
    type: String,
    zone: String,
    duration: Number,
    weather: Boolean,
    result: {
      waitDelta: String,
      fansAffected: String,
      rerouteSuccess: String,
      affectedZones: [String],
      mitigations: [String],
    },
  },
  { timestamps: true }
);

export const ScenarioRun =
  mongoose.models.ScenarioRun ??
  mongoose.model("ScenarioRun", scenarioRunSchema);
