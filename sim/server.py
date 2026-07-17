"""
ArenaSense crowd simulation service.

Stdlib-only HTTP server that runs a tick-based stadium crowd model and
exposes it as JSON. The Next.js app proxies to this via /api/sim/*.

Run:  python sim/server.py            (port from SIM_PORT env, default 8787)

Endpoints:
  GET  /state     -> full live state (zones, kpis, shuttles, history, phase)
  POST /scenario  -> {"type","zone","duration","weather"} -> projected impact
  GET  /health    -> {"ok": true}
"""

import json
import math
import os
import random
import threading
import time
from collections import deque
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PORT = int(os.environ.get("SIM_PORT", "8787"))
TICK_SECONDS = 2.0
HISTORY_LEN = 90  # ~3 minutes of points at 2s ticks

ZONES = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"]

# Base attractiveness per zone (South biased busy, West quiet) and
# neighbour adjacency for spillover coupling.
ZONE_BIAS = {
    "N": 0.40, "NE": 0.55, "E": 0.62, "SE": 0.74,
    "S": 0.86, "SW": 0.58, "W": 0.30, "NW": 0.36,
}
NEIGHBOURS = {
    "N": ["NW", "NE"], "NE": ["N", "E"], "E": ["NE", "SE"],
    "SE": ["E", "S"], "S": ["SE", "SW"], "SW": ["S", "W"],
    "W": ["SW", "NW"], "NW": ["W", "N"],
}

# Match phases cycle so the demo always shows movement.
# (name, duration_s, crowd_pressure multiplier)
PHASES = [
    ("arrival", 180, 1.00),
    ("pre-kickoff surge", 120, 1.18),
    ("first half", 240, 0.88),
    ("halftime rush", 120, 1.22),
    ("second half", 240, 0.90),
    ("egress", 180, 1.10),
]
PHASE_TOTAL = sum(d for _, d, _ in PHASES)

SCENARIO_TYPES = {
    "Gate Closure":       {"wait": 1.00, "reach": 1.00, "reroute": 0.00},
    "Weather Event":      {"wait": 0.80, "reach": 1.60, "reroute": -6.0},
    "Transit Delay":      {"wait": 0.60, "reach": 1.30, "reroute": 4.0},
    "Power Interruption": {"wait": 1.30, "reach": 1.80, "reroute": -10.0},
    "Medical Surge":      {"wait": 0.45, "reach": 0.70, "reroute": 8.0},
}

ZONE_NAMES = {
    "N": "North Stand", "NE": "North-East", "E": "East Stand",
    "SE": "South-East", "S": "South Stand", "SW": "South-West",
    "W": "West Stand", "NW": "North-West",
}


class Sim:
    def __init__(self):
        self.lock = threading.Lock()
        self.t0 = time.time()
        self.rng = random.Random(2026)
        self.zones = {z: ZONE_BIAS[z] * 100 * self.rng.uniform(0.85, 1.05) for z in ZONES}
        self.history = {z: deque(maxlen=HISTORY_LEN) for z in ZONES}
        self.attendance = 41250.0
        self.wait = 3.6
        self.incidents = 6
        self.gates_open = 14
        self.shuttles = {
            "A": {"name": "Line A — Secaucus", "occ": 55.0, "next": 180},
            "B": {"name": "Line B — Hoboken", "occ": 28.0, "next": 340},
            "C": {"name": "Line C — Newark", "occ": 82.0, "next": 60},
        }
        # Seed history with a short back-fill so charts aren't empty at boot.
        for _ in range(HISTORY_LEN // 2):
            self._tick(seed_fill=True)

    # ── model ──────────────────────────────────────────────────────────
    def _phase(self):
        t = (time.time() - self.t0) % PHASE_TOTAL
        acc = 0.0
        for name, dur, mult in PHASES:
            acc += dur
            if t < acc:
                frac = 1 - (acc - t) / dur
                return name, mult, frac
        return PHASES[-1][0], PHASES[-1][2], 1.0

    def _tick(self, seed_fill=False):
        phase, pressure, frac = self._phase()
        for z in ZONES:
            target = ZONE_BIAS[z] * 100 * pressure
            # halftime/egress push crowds to concourses unevenly
            target += 6 * math.sin(frac * math.pi * 2 + hash(z) % 7)
            # neighbour spillover: crowded neighbours leak into this zone
            spill = sum(max(0.0, self.zones[n] - 78) for n in NEIGHBOURS[z]) * 0.06
            drift = 0.16 * (target + spill - self.zones[z])
            noise = self.rng.gauss(0, 1.4)
            self.zones[z] = min(98.0, max(8.0, self.zones[z] + drift + noise))
            self.history[z].append(round(self.zones[z], 1))

        # KPIs
        inflow = {"arrival": 175, "pre-kickoff surge": 260, "halftime rush": 30,
                  "first half": 40, "second half": 15, "egress": -240}.get(phase, 50)
        self.attendance = min(82500, max(30000, self.attendance + inflow * self.rng.uniform(0.7, 1.2)))
        crowd_max = max(self.zones.values())
        self.wait += 0.12 * ((2.0 + (crowd_max - 50) / 12.0) - self.wait) + self.rng.gauss(0, 0.08)
        self.wait = max(0.8, min(12.0, self.wait))
        if self.rng.random() < 0.06:
            self.incidents = max(2, min(11, self.incidents + self.rng.choice([-1, 1])))
        if self.rng.random() < 0.02:
            self.gates_open = max(12, min(16, self.gates_open + self.rng.choice([-1, 1])))

        # Shuttles
        for s in self.shuttles.values():
            s["occ"] = max(10.0, min(97.0, s["occ"] + self.rng.gauss(0, 2.2)
                                     + (3.0 if phase == "egress" else -0.4)))
            step = 0 if seed_fill else TICK_SECONDS
            s["next"] = s["next"] - step
            if s["next"] <= 0:
                s["next"] = self.rng.randint(120, 420)

        self.phase = phase

    def run(self):
        while True:
            time.sleep(TICK_SECONDS)
            with self.lock:
                self._tick()

    # ── views ──────────────────────────────────────────────────────────
    @staticmethod
    def _density(v):
        return "high" if v >= 75 else "moderate" if v >= 50 else "low"

    def state(self):
        with self.lock:
            zones = []
            for z in ZONES:
                hist = list(self.history[z])
                slope = (hist[-1] - hist[-8]) / 8 if len(hist) >= 8 else 0.0
                zones.append({
                    "id": z,
                    "name": ZONE_NAMES[z],
                    "value": round(self.zones[z]),
                    "density": self._density(self.zones[z]),
                    "slope": round(slope, 2),   # %/tick
                })
            return {
                "ok": True,
                "phase": self.phase,
                "updatedAt": time.time(),
                "zones": zones,
                "history": {z: list(self.history[z]) for z in ZONES},
                "kpis": {
                    "attendance": int(self.attendance),
                    "waitMin": round(self.wait, 1),
                    "incidents": self.incidents,
                    "gatesOpen": self.gates_open,
                    "gatesTotal": 16,
                },
                "shuttles": [
                    {"id": k, "name": v["name"], "occupancy": round(v["occ"]),
                     "nextSeconds": int(max(0, v["next"]))}
                    for k, v in self.shuttles.items()
                ],
            }

    def scenario(self, body):
        stype = body.get("type", "Gate Closure")
        zone_name = body.get("zone", "South Stand")
        duration = float(body.get("duration", 30))
        weather = bool(body.get("weather", False))
        mult = SCENARIO_TYPES.get(stype, SCENARIO_TYPES["Gate Closure"])

        zid = next((k for k, v in ZONE_NAMES.items() if v == zone_name), "S")
        with self.lock:
            zval = self.zones[zid]
            attendance = self.attendance
            base_wait = self.wait

        congestion = zval / 100.0
        wait_delta = (2.5 + congestion * 9.0) * mult["wait"] * (duration / 30.0) ** 0.6
        if weather:
            wait_delta *= 1.35
        affected = [zid] + NEIGHBOURS[zid]
        share = (zval + sum(self.zones[n] for n in NEIGHBOURS[zid]) * 0.45) / 300.0
        fans = int(attendance * share * mult["reach"] * min(1.0, duration / 45.0 + 0.35))
        reroute = 88 - congestion * 24 + mult["reroute"] - (8 if weather else 0)
        reroute = max(35, min(96, reroute))

        quiet = min(ZONES, key=lambda z: self.zones[z])
        mitigations = [
            f"Open auxiliary lanes at {ZONE_NAMES[quiet]} gates and add "
            f"{max(2, int(wait_delta // 2))} stewards to the {zone_name} concourse.",
            f"Push reroute notifications to ~{fans:,} affected ticket-holders "
            f"(projected {reroute:.0f}% adoption).",
            f"Pre-stage medical + stewarding at {ZONE_NAMES[NEIGHBOURS[zid][0]]} and "
            f"{ZONE_NAMES[NEIGHBOURS[zid][1]]} for the spillover window (~{int(duration)} min).",
            f"Hold {ZONE_NAMES[quiet]} throughput at current rate "
            f"({self.zones[quiet]:.0f}% load) to absorb redirected flow.",
        ]
        if weather:
            mitigations.insert(1, "Activate covered queuing zones and issue a "
                                  "weather-hold advisory to arriving fans.")

        return {
            "ok": True,
            "waitDelta": f"+{wait_delta:.1f} min",
            "fansAffected": f"{fans:,}",
            "rerouteSuccess": f"{reroute:.0f}%",
            "affectedZones": affected,
            "mitigations": mitigations[:4],
            "baseline": {"wait": round(base_wait, 1), "zone": zid, "zoneLoad": round(zval)},
        }


SIM = Sim()


class Handler(BaseHTTPRequestHandler):
    def _send(self, obj, status=200):
        data = json.dumps(obj).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, *args):  # quiet
        pass

    def do_GET(self):
        if self.path == "/state":
            self._send(SIM.state())
        elif self.path == "/health":
            self._send({"ok": True})
        else:
            self._send({"ok": False, "error": "not_found"}, 404)

    def do_POST(self):
        if self.path == "/scenario":
            try:
                length = int(self.headers.get("Content-Length", 0))
                body = json.loads(self.rfile.read(length) or b"{}")
            except (ValueError, json.JSONDecodeError):
                body = {}
            self._send(SIM.scenario(body))
        else:
            self._send({"ok": False, "error": "not_found"}, 404)


def main():
    threading.Thread(target=SIM.run, daemon=True).start()
    server = ThreadingHTTPServer(("127.0.0.1", PORT), Handler)
    print(f"ArenaSense sim running on http://127.0.0.1:{PORT}")
    server.serve_forever()


if __name__ == "__main__":
    main()
