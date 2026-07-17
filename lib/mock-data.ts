// ArenaSense — mock data. Every page reads from here. FIFA World Cup 2026.

export type Density = "low" | "moderate" | "high";
export type IncidentCategory =
  | "medical"
  | "security"
  | "facilities"
  | "crowd";
export type Priority = "high" | "medium" | "low";

// ── Match ──────────────────────────────────────────────────────────────
export const matchData = {
  home: { name: "Argentina", code: "ARG", flag: "🇦🇷" },
  away: { name: "France", code: "FRA", flag: "🇫🇷" },
  stage: "Semi-Final",
  kickoff: "20:00",
  venue: "MetLife Stadium",
  city: "East Rutherford, NJ",
  // Countdown target — seconds from "now" resolved on the client.
  kickoffOffsetSeconds: 2 * 3600 + 47 * 60 + 12,
  attendance: 47832,
  capacity: 82500,
} as const;

// ── Crowd density (8 zones) ────────────────────────────────────────────
export interface Zone {
  id: string;
  name: string;
  value: number; // 0-100 %
  density: Density;
  recommendation: string;
  trend: string;
  gridArea: string; // css grid-area for the map layout
}

function densityFor(v: number): Density {
  if (v >= 75) return "high";
  if (v >= 50) return "moderate";
  return "low";
}

export const crowdDensity: Zone[] = [
  {
    id: "N",
    name: "North Stand",
    value: 34,
    density: densityFor(34),
    recommendation: "Clear flow. Preferred entry for Sections 110–118.",
    trend: "Stable — expected to hold below 40% through kickoff.",
    gridArea: "n",
  },
  {
    id: "NE",
    name: "North-East",
    value: 55,
    density: densityFor(55),
    recommendation: "Moderate build-up near concourse C.",
    trend: "Rising +6%/10min — monitor after halftime.",
    gridArea: "ne",
  },
  {
    id: "E",
    name: "East Stand",
    value: 62,
    density: densityFor(62),
    recommendation: "Use upper concourse to bypass concession queue.",
    trend: "Rising — projected 71% by 19:40.",
    gridArea: "e",
  },
  {
    id: "SE",
    name: "South-East",
    value: 78,
    density: densityFor(78),
    recommendation: "Congested. Reroute via Gate 6 for Sections 140s.",
    trend: "High — approaching capacity in ~14 min.",
    gridArea: "se",
  },
  {
    id: "S",
    name: "South Stand",
    value: 87,
    density: densityFor(87),
    recommendation: "At capacity. Hold entry; redirect to West gates.",
    trend: "Critical — sustained peak, staff dispatched.",
    gridArea: "s",
  },
  {
    id: "SW",
    name: "South-West",
    value: 59,
    density: densityFor(59),
    recommendation: "Steady. Family entrance operating normally.",
    trend: "Flat — no action needed.",
    gridArea: "sw",
  },
  {
    id: "W",
    name: "West Stand",
    value: 28,
    density: densityFor(28),
    recommendation: "Lowest density. Fastest entry and restrooms.",
    trend: "Falling — capacity available.",
    gridArea: "w",
  },
  {
    id: "NW",
    name: "North-West",
    value: 31,
    density: densityFor(31),
    recommendation: "Open flow. Accessible route to elevators A/B.",
    trend: "Stable.",
    gridArea: "nw",
  },
];

// The compact 4-segment strip on the fan home.
export const densityStrip = [
  { label: "North", value: 34, density: densityFor(34) },
  { label: "East", value: 62, density: densityFor(62) },
  { label: "South", value: 87, density: densityFor(87) },
  { label: "West", value: 28, density: densityFor(28) },
];

// ── Incidents (6) ──────────────────────────────────────────────────────
export interface Incident {
  id: string;
  category: IncidentCategory;
  title: string;
  summary: string;
  zone: string;
  time: string; // relative
  priority: Priority;
  actions?: string[];
}

export const incidents: Incident[] = [
  {
    id: "INC-2041",
    category: "medical",
    title: "Fan reported dizziness — Section 142",
    summary:
      "AI triage: possible heat-related. Non-critical. Medic dispatched, ETA 2 min. Cooling station B nearest.",
    zone: "SE · Sec 142",
    time: "1m ago",
    priority: "high",
    actions: [
      "Dispatch nearest medic (assigned: M-07)",
      "Open cooling station B, notify fan",
      "Log vitals on arrival, escalate if BP abnormal",
    ],
  },
  {
    id: "INC-2040",
    category: "security",
    title: "Unattended bag near Gate 4",
    summary:
      "Reported by volunteer V-118. AI flagged low-risk (matches lost-property pattern). Security en route to inspect.",
    zone: "NE · Gate 4",
    time: "4m ago",
    priority: "high",
  },
  {
    id: "INC-2039",
    category: "crowd",
    title: "Queue surge at South turnstiles",
    summary:
      "Density 87%, above threshold. AI recommends opening 2 auxiliary lanes and rerouting to West.",
    zone: "S · Turnstiles 12–16",
    time: "6m ago",
    priority: "medium",
  },
  {
    id: "INC-2038",
    category: "facilities",
    title: "Restroom out of service — Concourse C",
    summary:
      "Two units offline. Maintenance notified. Nearest alternative signposted 40m east.",
    zone: "E · Concourse C",
    time: "12m ago",
    priority: "low",
  },
  {
    id: "INC-2037",
    category: "medical",
    title: "Minor slip, no injury — West ramp",
    summary:
      "Fan declined assistance. Wet floor signage placed. Closed after cleanup.",
    zone: "W · Ramp 3",
    time: "18m ago",
    priority: "low",
  },
  {
    id: "INC-2036",
    category: "security",
    title: "Ticket dispute at Gate 2",
    summary:
      "Duplicate scan detected. Guest services resolving. AI verified original entry at 18:52.",
    zone: "NW · Gate 2",
    time: "23m ago",
    priority: "medium",
  },
];

// ── Volunteer tasks (3) ────────────────────────────────────────────────
export interface Task {
  id: string;
  priority: Priority;
  type: string;
  detail: string;
  location: string;
  distance: string;
  eta: string;
}

export const activeTask: Task = {
  id: "TSK-561",
  priority: "high",
  type: "Medical Escort",
  detail: "Escort mobility-assist guest from Gate 3 to Section 118, elevator A.",
  location: "Gate 3 → Sec 118",
  distance: "120 m",
  eta: "In progress",
};

export const tasks: Task[] = [
  {
    id: "TSK-562",
    priority: "high",
    type: "Medical Escort",
    detail: "Wheelchair assistance requested at West entrance.",
    location: "West Entrance",
    distance: "80 m",
    eta: "2 min",
  },
  {
    id: "TSK-563",
    priority: "medium",
    type: "Lost Child",
    detail: "Reunite child (age ~7) with guardian at Guest Services NE.",
    location: "NE Guest Services",
    distance: "210 m",
    eta: "5 min",
  },
  {
    id: "TSK-564",
    priority: "low",
    type: "Restroom Check",
    detail: "Verify supplies and cleanliness, Concourse C restrooms.",
    location: "Concourse C",
    distance: "340 m",
    eta: "8 min",
  },
];

// ── Transport (4 options) ──────────────────────────────────────────────
export interface TransitOption {
  id: string;
  mode: "shuttle" | "metro" | "rideshare" | "bike";
  name: string;
  eta: string;
  carbonSaved: string; // kg CO2 vs. car
  detail: string;
  recommended?: boolean;
}

export const transitOptions: TransitOption[] = [
  {
    id: "T1",
    mode: "shuttle",
    name: "Express Shuttle — Line A",
    eta: "8 min",
    carbonSaved: "3.1 kg",
    detail: "Direct to Secaucus Junction. Departs every 4 min.",
    recommended: true,
  },
  {
    id: "T2",
    mode: "metro",
    name: "NJ Transit — Blue Line",
    eta: "12 min",
    carbonSaved: "2.8 kg",
    detail: "Meadowlands rail to NY Penn. Runs every 10 min.",
  },
  {
    id: "T3",
    mode: "rideshare",
    name: "EV Rideshare Pool",
    eta: "15 min",
    carbonSaved: "1.2 kg",
    detail: "Shared electric vehicle. Pickup at Lot G.",
  },
  {
    id: "T4",
    mode: "bike",
    name: "City Bike-Share",
    eta: "18 min",
    carbonSaved: "4.0 kg",
    detail: "Dedicated bike lane to Hoboken terminal.",
  },
];

export interface ShuttleLine {
  id: string;
  name: string;
  occupancy: number; // 0-100
  next: string;
}

export const shuttleStatus: ShuttleLine[] = [
  { id: "A", name: "Line A — Secaucus", occupancy: 60, next: "3 min" },
  { id: "B", name: "Line B — Hoboken", occupancy: 30, next: "6 min" },
  { id: "C", name: "Line C — Newark", occupancy: 85, next: "1 min" },
];

export const carbonTracker = {
  saved: 2.4, // kg this trip
  ringPct: 73,
  badge: "Eco Champion",
  seasonSaved: 18.6,
  rank: 142,
};

// ── Staffing recommendations (3) ───────────────────────────────────────
export interface StaffingRec {
  id: string;
  zone: string;
  window: string;
  action: string;
  delta: string;
  tone: "danger" | "warn" | "accent";
}

export const staffingRecommendations: StaffingRec[] = [
  {
    id: "SR-1",
    zone: "South Turnstiles",
    window: "Now – 19:45",
    action: "+4 stewards, open 2 auxiliary lanes",
    delta: "Cuts wait ~5.2 min",
    tone: "danger",
  },
  {
    id: "SR-2",
    zone: "East Concourse",
    window: "19:30 – 20:15",
    action: "+2 concession staff, 1 wayfinding volunteer",
    delta: "Cuts queue ~2.1 min",
    tone: "warn",
  },
  {
    id: "SR-3",
    zone: "West Gates",
    window: "Now – 20:00",
    action: "Reassign 3 stewards from West (under-utilized)",
    delta: "Frees 3 staff, no impact",
    tone: "accent",
  },
];

// ── KPI cards (4) ──────────────────────────────────────────────────────
export interface KpiDatum {
  id: string;
  label: string;
  value: number;
  display?: string; // override formatting
  suffix?: string;
  tone: "accent" | "warn" | "danger" | "info";
  trend: string;
  trendDir: "up" | "down" | "flat";
  decimals?: number;
}

export const kpiData: KpiDatum[] = [
  {
    id: "attendance",
    label: "Attendance",
    value: 47832,
    tone: "info",
    trend: "+1,204 last 10m",
    trendDir: "up",
  },
  {
    id: "wait",
    label: "Avg Wait Time",
    value: 4.2,
    suffix: "min",
    decimals: 1,
    tone: "warn",
    trend: "+0.6 vs. target",
    trendDir: "up",
  },
  {
    id: "incidents",
    label: "Active Incidents",
    value: 7,
    tone: "danger",
    trend: "2 high priority",
    trendDir: "up",
  },
  {
    id: "gates",
    label: "Gates Open",
    value: 14,
    display: "14/16",
    tone: "accent",
    trend: "2 in setup",
    trendDir: "flat",
  },
];

// ── Situation brief (AI, organizer) ────────────────────────────────────
export const situationBrief = {
  updated: "42s ago",
  body: `Overall status nominal with one pressure point. South Stand density is sustained at 87% — auxiliary lanes recommended and staffing dispatched. Entry flow is 1,204 fans/10min, tracking 4% ahead of the 19:00 projection. Two high-priority incidents are active (1 medical, 1 security), both with responders en route. Weather is stable at 24°C; no heat-stress threshold breached. Transport egress capacity is healthy across all four modes. Recommended focus for the next 15 minutes: relieve South turnstiles and pre-position medical near SE concourse.`,
};

// ── Weather advisory ───────────────────────────────────────────────────
export const weatherAdvisory = {
  temp: "24°C",
  condition: "Clear",
  humidity: "48%",
  wind: "11 km/h",
  advisory:
    "No heat-stress risk. Light breeze from NW. Hydration stations at 70% stock — top up SE before halftime.",
  level: "low" as Density,
};

// ── Languages (12) ─────────────────────────────────────────────────────
export interface Language {
  code: string;
  name: string;
  flag: string;
}

export const languages: Language[] = [
  { code: "en", name: "English", flag: "🇬🇧" },
  { code: "es", name: "Español", flag: "🇪🇸" },
  { code: "fr", name: "Français", flag: "🇫🇷" },
  { code: "pt", name: "Português", flag: "🇧🇷" },
  { code: "de", name: "Deutsch", flag: "🇩🇪" },
  { code: "it", name: "Italiano", flag: "🇮🇹" },
  { code: "ar", name: "العربية", flag: "🇸🇦" },
  { code: "ja", name: "日本語", flag: "🇯🇵" },
  { code: "ko", name: "한국어", flag: "🇰🇷" },
  { code: "zh", name: "中文", flag: "🇨🇳" },
  { code: "hi", name: "हिन्दी", flag: "🇮🇳" },
  { code: "ru", name: "Русский", flag: "🇷🇺" },
];

export const quickPhrases = [
  "Where is Gate 3?",
  "Nearest first-aid",
  "Two waters, please",
  "How do I get to Section 118?",
];

// ── Accessibility ──────────────────────────────────────────────────────
export type AccessMode = "wheelchair" | "visual" | "hearing" | "sensory";

export interface AccessStep {
  n: number;
  title: string;
  detail: string;
  meta: string;
}

export const accessibilitySteps: AccessStep[] = [
  {
    n: 1,
    title: "Enter via West accessible gate",
    detail: "Step-free entry. Wide turnstile lane 3 is open and staffed.",
    meta: "0 m · Start",
  },
  {
    n: 2,
    title: "Take elevator A to Level 2",
    detail: "Elevator A is operational. Attendant present 18:00–22:30.",
    meta: "90 m · 2 min",
  },
  {
    n: 3,
    title: "Follow Concourse to Section 204",
    detail: "Level, unobstructed path. Rest bench at midpoint.",
    meta: "180 m · 3 min",
  },
  {
    n: 4,
    title: "Arrive at Section 204, Row A",
    detail: "Companion seating and sightline-cleared wheelchair bay.",
    meta: "280 m · Arrive",
  },
];

export const accessRouteSummary = {
  destination: "Section 204",
  distance: "280 m",
  duration: "6 min",
  volunteerEtaSeconds: 3 * 60 + 42,
};

export interface SensoryZone {
  id: string;
  name: string;
  location: string;
  noise: number; // 0-100
  light: number; // 0-100
  status: string;
}

export const sensoryZones: SensoryZone[] = [
  {
    id: "SZ1",
    name: "Quiet Room B2",
    location: "Level 1 · West",
    noise: 18,
    light: 30,
    status: "Open · 4 seats free",
  },
  {
    id: "SZ2",
    name: "Family Zone",
    location: "Level 1 · NW",
    noise: 44,
    light: 55,
    status: "Open · moderate",
  },
  {
    id: "SZ3",
    name: "Sensory Pod C",
    location: "Level 2 · SE",
    noise: 12,
    light: 22,
    status: "Open · 2 pods free",
  },
];

// ── Navigation chat (fan, PulseGuide) ──────────────────────────────────
export interface ChatMsg {
  id: string;
  from: "ai" | "user";
  text: string;
  map?: boolean;
}

export const navChat: ChatMsg[] = [
  {
    id: "m1",
    from: "ai",
    text: "Hi, I'm PulseGuide. I can navigate you anywhere in MetLife Stadium and factor in live crowd density. Where would you like to go?",
  },
  {
    id: "m2",
    from: "user",
    text: "How do I get to Gate 3 from the West parking lot?",
  },
  {
    id: "m3",
    from: "ai",
    text: "From West Lot G, head east along the pedestrian promenade for 220 m. Gate 3 is on your left, just past the accessible entrance. West side density is low (28%), so this route is the fastest right now — about 4 minutes on foot.",
    map: true,
  },
  {
    id: "m4",
    from: "user",
    text: "Where's the nearest restroom after I'm in?",
  },
  {
    id: "m5",
    from: "ai",
    text: "Once through Gate 3, the nearest restrooms are 35 m ahead on Concourse A (right side). Concourse C is currently busier — I'd skip it. Want me to guide you to your seat next?",
  },
];

export const navSuggestions = [
  "Find my seat",
  "Nearest first-aid",
  "Prayer room",
  "Closest concessions",
];

// PulseGuide functional chatbot — fixed branching Q&A knowledge base.
export interface PulseAnswer {
  id: string;
  q: string; // chip label / canonical question
  a: string; // scripted answer
  map?: boolean; // render inline route map
  followUps: string[]; // ids of follow-up suggestions
  keywords: string[]; // free-text matching
}

export const pulseGuideIntro =
  "Hi, I'm PulseGuide — your AI navigator for MetLife Stadium. I factor in live crowd density to route you the fastest way. What are you looking for?";

export const pulseGuideStarters = ["gate3", "seat", "restroom", "crowd"];

export const pulseGuideKB: PulseAnswer[] = [
  {
    id: "gate3",
    q: "Gate 3 directions",
    a: "From West Lot G, head east along the pedestrian promenade for 220 m — Gate 3 is on your left, just past the accessible entrance. West-side density is low (28%) right now, so this is the fastest way in: about 4 minutes on foot.",
    map: true,
    followUps: ["seat", "restroom", "firstaid"],
    keywords: ["gate", "gate 3", "entrance", "entry", "get in"],
  },
  {
    id: "seat",
    q: "Find my seat",
    a: "Your seat is Section 118, Row 12, Seat 7 — North-East, lower tier. Once inside Gate 3, bear left along Concourse A and take Portal 118. It's roughly 3 minutes. NE density is moderate (55%), so give yourself an extra minute near the portal.",
    followUps: ["restroom", "food", "crowd"],
    keywords: ["seat", "section", "my seat", "where do i sit", "118", "row"],
  },
  {
    id: "restroom",
    q: "Nearest restroom",
    a: "The nearest restrooms are 35 m ahead on Concourse A, right-hand side. Skip Concourse C for now — it's busier and one unit there is out of service. Estimated queue on Concourse A: under 2 minutes.",
    followUps: ["food", "seat"],
    keywords: ["restroom", "toilet", "bathroom", "washroom", "wc", "loo"],
  },
  {
    id: "firstaid",
    q: "Nearest first-aid",
    a: "The closest first-aid station is at the SE concourse, 120 m from your position, staffed by two medics. There's also a cooling station beside it. If it's urgent, tap 'Request Help' and I'll dispatch a responder to you directly.",
    followUps: ["gate3", "seat"],
    keywords: ["first aid", "first-aid", "medic", "medical", "hurt", "injury", "help", "sick"],
  },
  {
    id: "food",
    q: "Closest concessions",
    a: "Nearest concessions are on Concourse A (40 m): 'Halftime Grill' with a ~4 min wait, and a beverage kiosk with no queue. The larger food court on Concourse C is 6 min away but currently packed — I'd stick with Concourse A.",
    followUps: ["seat", "restroom"],
    keywords: ["food", "eat", "concession", "drink", "beer", "water", "hungry", "snack"],
  },
  {
    id: "prayer",
    q: "Prayer room",
    a: "The multi-faith prayer room is on Level 1, West concourse, near elevator B — about 5 minutes from you. It's quiet right now with wudu facilities available. Signage is marked with a purple icon along the way.",
    followUps: ["gate3", "restroom"],
    keywords: ["prayer", "pray", "faith", "worship", "quiet room", "meditation"],
  },
  {
    id: "crowd",
    q: "Beat the crowd",
    a: "Right now the South Stand is at 87% (avoid it) and West is lowest at 28%. If you're flexible, route through West concourses. I'd also head to concessions before the 19:40 rush — density there is climbing about 6% every 10 minutes.",
    map: true,
    followUps: ["food", "transport", "exit"],
    keywords: ["crowd", "busy", "avoid", "quiet", "less busy", "packed", "congestion"],
  },
  {
    id: "transport",
    q: "How do I get home?",
    a: "Greenest and fastest is Express Shuttle Line A — 8 min, departing every 4 min from the West transit plaza, currently 60% full. NJ Transit Blue Line is a solid backup at 12 min. I'd leave a few minutes before the final whistle to beat the egress wave.",
    followUps: ["exit", "crowd"],
    keywords: ["home", "leave", "shuttle", "transport", "train", "metro", "parking", "car", "bus"],
  },
  {
    id: "exit",
    q: "Fastest exit",
    a: "From Section 118, your fastest exit is Gate 3 via Concourse A (West), which stays under-utilized. Avoid the South exits after the whistle. Total walk to the West transit plaza: about 6 minutes.",
    followUps: ["transport", "crowd"],
    keywords: ["exit", "out", "leave stadium", "way out", "fastest exit"],
  },
];

export const pulseGuideFallback =
  "I can help with directions, your seat, restrooms, first-aid, food, prayer room, beating the crowds, and getting home. Try one of the suggestions below, or ask me about any of those.";

// ── Scenario simulator ─────────────────────────────────────────────────
export const scenarioTypes = [
  "Gate Closure",
  "Weather Event",
  "Transit Delay",
  "Power Interruption",
  "Medical Surge",
];

export const scenarioZones = crowdDensity.map((z) => z.name);

export interface ScenarioResult {
  waitDelta: string;
  fansAffected: string;
  rerouteSuccess: string;
  affectedZones: string[];
  mitigations: string[];
}

export const scenarioResult: ScenarioResult = {
  waitDelta: "+8.5 min",
  fansAffected: "12,400",
  rerouteSuccess: "74%",
  affectedZones: ["S", "SE", "E"],
  mitigations: [
    "Open Gate 6 and Gate 7 as overflow, add 6 stewards to South concourse.",
    "Push reroute notification to affected ticket-holders via app (est. 74% adoption).",
    "Pre-stage 2 medical teams at SE concourse for the surge window.",
    "Hold West gate throughput at current rate to absorb redirected flow.",
  ],
};
