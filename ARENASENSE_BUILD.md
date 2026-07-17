# ArenaSense — Complete Build Specification

> **Paste this entire file into Claude Code.** It contains everything needed to build the full ArenaSense platform.

---

## MISSION

Build **ArenaSense** — a GenAI-enabled multi-role stadium intelligence platform for FIFA World Cup 2026. 4 user roles (Fan, Organizer, Volunteer, Venue Staff) through one unified system. Built in the existing Next.js project using **Tailwind CSS**, **shadcn/ui**, and **GSAP** for animations.

**Style:** Minimalist. Professional. Futuristic. Bloomberg Terminal meets NASA mission control. No vibecoded stuff. No decorative gradients, particles, or visual noise. Data-forward.

---

## TECH STACK

- Next.js (App Router) — already initialized
- Tailwind CSS (already configured)
- shadcn/ui — `npx shadcn@latest init` then `npx shadcn@latest add button card badge tabs dialog sheet input dropdown-menu avatar separator tooltip progress scroll-area`
- GSAP — `npm install gsap`
- Fonts: Space Grotesk, Inter, IBM Plex Mono via `next/font/google`
- Icons: Lucide React (comes with shadcn)

---

## DESIGN TOKENS

### Colors
```
--bg-primary: #0B0F1A
--bg-surface: #121826
--bg-surface-elevated: #1A2236
--accent-primary: #00E5A0
--accent-secondary: #3D8BFD
--accent-warning: #FFB020
--accent-danger: #FF4D5E
--accent-gold: #F4C94F
--text-primary: #F5F7FA
--text-secondary: #9AA5B8
--text-muted: #5C6579
--border-glass: rgba(255,255,255,0.06)
```

### Typography
- H1: Space Grotesk 700, 40px/48px, tracking -0.02em
- H2: Space Grotesk 700, 28px/36px
- H3: Space Grotesk 600, 20px/28px
- Body: Inter 400, 16px/24px
- Body-sm: Inter 400, 13px/18px
- Caption: Inter 500, 11px/16px, uppercase, tracking 0.08em
- Data: IBM Plex Mono 500, tabular-nums (ALL numbers/timers/stats)

### Spacing
4px base. Scale: 4, 8, 12, 16, 24, 32, 48, 64, 96px

### Radius
Cards/Buttons: 12px. Modals: 20px. Pills/Badges: 999px.

### Card
bg #121826, 1px border rgba(255,255,255,0.06), radius 12px, padding 24px, shadow 0 4px 24px rgba(0,0,0,0.3)

### Primary Button
bg #00E5A0, text #0B0F1A, weight 600, 14px, radius 10px, padding 10px 24px. Hover: brightness(1.1).

### Badge/Pill
radius 999px, 11px uppercase, tracking 0.08em, bg at 12% opacity of status color.

---

## GSAP ANIMATIONS

- Page mount: `gsap.from(el, { opacity: 0, y: 8, duration: 0.3 })`
- Stagger cards: `gsap.from('.card', { opacity: 0, y: 16, stagger: 0.08, duration: 0.4 })`
- Count-up KPIs: gsap.to counter object
- Live pulse: `gsap.to(dot, { opacity: 0.4, repeat: -1, yoyo: true, duration: 1.5 })`

---

## FILE STRUCTURE

```
app/
  layout.tsx              Root layout (fonts, metadata)
  page.tsx                Landing / Role-Selector
  globals.css             Tailwind + CSS variables
  fan/
    layout.tsx            Fan layout (navbar + bottom tabs)
    page.tsx              Fan Home Dashboard
    navigate/page.tsx     AI Navigation Chat
    heatmap/page.tsx      Crowd Heatmap View
    accessibility/page.tsx Accessibility Assistant
    transport/page.tsx    Transportation Hub
  organizer/
    layout.tsx            Organizer layout
    page.tsx              Command Center Dashboard
    simulator/page.tsx    Scenario Simulator
  volunteer/
    layout.tsx
    page.tsx              Volunteer Task Console
  staff/
    layout.tsx
    page.tsx              Venue Staff Incident Feed
components/
  ui/                     shadcn components
  navbar.tsx
  bottom-tab-bar.tsx
  kpi-card.tsx
  incident-card.tsx
  chat-bubble.tsx
  language-modal.tsx
  stadium-map.tsx
  shuttle-bar.tsx
  priority-pill.tsx
lib/
  mock-data.ts
  utils.ts
```

---

## PAGE SPECS

### 1. Landing / Role-Selector (app/page.tsx)
Full-screen bg #0B0F1A, centered. "ArenaSense" wordmark (Space Grotesk 700, 48px) with gold #F4C94F underline. Tagline below. 4 role cards in horizontal row (stack on mobile): Fan (Compass icon, /fan), Organizer (BarChart3, /organizer), Volunteer (Users, /volunteer), Venue Staff (Shield, /staff). Each card: bg #121826, icon, title, description, green Enter button. GSAP stagger on mount.

### 2. Fan Home Dashboard (app/fan/page.tsx)
Navbar: logo, countdown timer (IBM Plex Mono #00E5A0), role pill, bell icon. Match Hero Card with gold left border: Argentina VS France, 20:00 kickoff, MetLife Stadium. Quick-Action 2x2 grid: Navigate/Accessibility/Transport/Translate. Crowd Density Strip: horizontal segmented bar (North=green, East=amber, South=red, West=green) + "View Map" link. Bottom tab bar: Home/Navigate/Heatmap/Transport/Profile.

### 3. AI Navigation Chat (app/fan/navigate/page.tsx)
Chat interface. Top: "PulseGuide" + green Online dot. AI bubbles (bg #1A2236, left) / User bubbles (bg #3D8BFD, right). Mock conversation about Gate 3 directions and restroom. Inline mini-map card with route line. Suggestion pills above input. Sticky input bar with mic (#00E5A0) and send buttons.

### 4. Crowd Heatmap (app/fan/heatmap/page.tsx)
"Crowd Density" header + live indicator. Stadium top-down SVG/div map with 8 color-coded zones (green/amber/red at 20% opacity). Zone data: North 34%, South 87%, East 62%, West 28%, NE 55%, SE 78%, NW 31%, SW 59%. Legend row. Selected zone detail panel: density %, AI recommendation, navigate button, trend prediction.

### 5. Accessibility Assistant (app/fan/accessibility/page.tsx)
Mode toggle pills: Wheelchair/Visual/Hearing/Sensory. Route steps as numbered cards to Section 204 (280m, 6 min). "Request Volunteer" button with live ETA counter (03:42). Sensory zones with noise/light level bars (Quiet Room B2, Family Zone, Sensory Pod C).

### 6. Transportation Hub (app/fan/transport/page.tsx)
Carbon tracker widget (2.4 kg saved, 73% ring, Eco Champion badge). Tabs: Shuttle/Metro/Rideshare/Bike-share. Transit cards ranked by carbon: Express Line A (8 min, AI RECOMMENDED), Blue Line (12 min), EV Rideshare (15 min), Bike-share (18 min). Shuttle occupancy bars: Line A 60% amber, Line B 30% green, Line C 85% red.

### 7. Multilingual Assistant (components/language-modal.tsx)
Sheet/Dialog overlay. 12 language pills with flags (English active). Search bar. Translation chat (user English right, AI Spanish left). Mic + camera scan + send buttons. Quick phrases row.

### 8. Organizer Command Center (app/organizer/page.tsx)
Desktop-first, dense grid. 4 KPI cards: Attendance 47,832 / Wait 4.2min (amber) / Incidents 7 (red) / Gates 14/16 (green). IBM Plex Mono 32px, GSAP count-up. Row 2: Live heatmap (7 cols) + AI Situation Brief (5 cols). Row 3: Incident feed with filter pills (6 cols) + AI Staffing recommendations (6 cols). Weather advisory banner.

### 9. Volunteer Task Console (app/volunteer/page.tsx)
Mobile-first. Active task card with timer 00:12:34 and Complete button. Task queue: HIGH (Medical escort, red pill), MEDIUM (Lost child, amber), LOW (Restroom check, green). Accept/Decline buttons. Position mini-map. Quick Report FAB (52px circle, #00E5A0).

### 10. Venue Staff Incident Feed (app/staff/page.tsx)
Live feed. Filter pills: All/Medical/Security/Facilities/Crowd. 6 incident cards with category badges (Medical=#FF4D5E, Security=#FFB020, Crowd=#F4C94F, Facilities=#3D8BFD), timestamps, zone tags, AI summaries. One expanded card with full detail, suggested actions list, Acknowledge/Escalate buttons.

### 11. Scenario Simulator (app/organizer/simulator/page.tsx)
Two columns (5/7). Left: Configure panel with scenario type dropdown (Gate Closure/Weather/Transit Delay/Power/Medical), zone dropdown, duration slider, weather toggle, Run Simulation button. Right: Impact Analysis with 3 KPI cards (+8.5 min wait red, 12,400 fans amber, 74% reroute green), mini heatmap, 4 numbered mitigation recommendations, Export/Apply buttons.

---

## MOCK DATA

Create lib/mock-data.ts with typed constants for: matchData, crowdDensity (8 zones), incidents (6 items), tasks (3 priorities), transitOptions (4 options), shuttleStatus (3 lines), staffingRecommendations (3 items), kpiData (4 KPIs), languages (12 languages with flags), accessibilitySteps (4 steps), sensoryZones (3 zones), scenarioResults.

---

## KEY RULES

1. Dark mode only. bg always #0B0F1A.
2. ALL numbers = IBM Plex Mono.
3. ALL headings = Space Grotesk.
4. ALL body = Inter.
5. No decorative elements. No gradients. No particles. No glow borders.
6. #00E5A0 only for: buttons, active states, live indicators, positive status.
7. Cards are flat. No glass blur.
8. Badges: 12% opacity bg of status color.
9. Use shadcn/ui as base, customize with CSS vars.
10. Every page uses mock data, not placeholders.
11. GSAP for animations.

---

## BUILD ORDER

1. **Install dependencies:** `npm install gsap lucide-react` then `npx shadcn@latest init` then add shadcn components
2. **Set up fonts** in root layout via `next/font/google` (Space Grotesk, Inter, IBM Plex Mono)
3. **Set up CSS variables** in `globals.css` with all color tokens
4. **Create `lib/mock-data.ts`** with all mock data
5. **Create shared components:** navbar, bottom-tab-bar, kpi-card, chat-bubble, etc.
6. **Build Landing Page** (`page.tsx`) — role selector
7. **Build Fan Layout** (`fan/layout.tsx`) — navbar + tab bar wrapper
8. **Build Fan Home Dashboard** (`fan/page.tsx`)
9. **Build AI Navigation Chat** (`fan/navigate/page.tsx`)
10. **Build Crowd Heatmap** (`fan/heatmap/page.tsx`)
11. **Build Accessibility Assistant** (`fan/accessibility/page.tsx`)
12. **Build Transportation Hub** (`fan/transport/page.tsx`)
13. **Build Multilingual Modal** (`components/language-modal.tsx`)
14. **Build Organizer Dashboard** (`organizer/page.tsx`)
15. **Build Scenario Simulator** (`organizer/simulator/page.tsx`)
16. **Build Volunteer Console** (`volunteer/page.tsx`)
17. **Build Staff Incident Feed** (`staff/page.tsx`)
18. **Add GSAP animations** to all pages (mount animations, count-ups, stagger)
19. **Responsive testing** — ensure mobile stack below 768px, desktop grid above 1024px
