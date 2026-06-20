# 🌍 CarbonLens — Carbon Footprint Awareness Platform

> **Virtual: PromptWars Hackathon · [Challenge 3] Carbon Footprint Awareness Platform**

A smart, multi-page web application that helps individuals understand, track, and reduce their personal carbon footprint through real-time calculations, personalised insights, global comparisons, and a Claude-powered AI advisor.

---

## 🎯 Chosen Vertical

**Challenge 3 — Carbon Footprint Awareness Platform**

Design a solution that helps individuals understand, track, and reduce their carbon footprint through simple actions and personalised insights.

---

## ✨ Features

### 🌍 Home Dashboard
- Hero section with live stats bar showing your last calculated footprint
- Navigation cards to all modules
- Data source transparency panel

### 🧮 Carbon Footprint Calculator
- 10+ input fields across Transport, Home Energy, Diet & Lifestyle
- Animated circular **Earth Gauge** — fills and transitions green → amber → red
- Benchmark comparisons: India avg (1.9 t), global avg (4.8 t), Paris 2050 target (2.0 t)
- Visual breakdown bars per emission category, sorted highest to lowest
- India percentile estimate — where you rank among Indian emitters
- "How far from Paris target" callout with link to Tips

### 💡 Tips Library
- 20 actionable tips across 4 categories: Transport, Energy, Diet, Shopping
- Filterable by category and by "High Impact" flag
- Each tip shows CO₂ savings estimate, impact level badge, and India-specific context
- Staggered card animation on render

### 📋 Activity Logger
- Log 13 types of daily activities (car trips, flights, meals, AC, cycling, deliveries…)
- localStorage persistence — survives page reloads with no backend
- Monthly summary: total CO₂, activity count, biggest category, % vs India average
- Delete individual entries; clear all logs option

### 📊 Global Comparison
- Horizontal bar chart comparing you vs 11 countries/benchmarks (USA, EU, China, India, Paris…)
- Sector breakdown table: India vs Global vs USA by category
- Key climate facts (Paris budget, India vs USA ratio, global reduction needed)
- India's climate progress panel (renewables, EV growth, grid intensity trend)

### 🤖 AI Eco Advisor (Claude-powered)
- Conversational AI powered by `claude-sonnet-4-6`
- System-prompted as India-specialist carbon advisor
- Auto-injects calculated footprint as context for personalised answers
- Multi-turn conversation with localStorage history (last 40 messages)
- 10 quick-question suggestion buttons
- Clear history option; keyboard shortcut (Enter to send)

---

## 📁 Repository Structure

```
carbonlens/
├── index.html                  # App shell — loads all CSS + JS modules
│
├── css/
│   ├── reset.css               # Minimal opinionated CSS reset
│   ├── tokens.css              # Design tokens (colours, fonts, spacing, radii)
│   ├── layout.css              # Nav, hero, page grid, footer, responsive breakpoints
│   ├── components.css          # Reusable UI: cards, buttons, forms, gauge, chat, tips
│   └── animations.css          # Keyframes, utility classes, reduced-motion override
│
├── js/
│   ├── config.js               # All constants: emission factors, benchmarks, AI system prompt
│   ├── utils.js                # Pure helpers: formatting, colours, toast, counter animation
│   ├── store.js                # Centralised state + localStorage persistence + pub/sub
│   ├── calculator.js           # Emission calculation engine + form render + gauge update
│   ├── tips.js                 # Tips data (20 items) + filter/render logic
│   ├── tracker.js              # Activity logger — add/delete/list/summary
│   ├── compare.js              # Country comparison chart + sector table + India facts
│   ├── chat.js                 # Claude AI chat — API call, history, context injection
│   ├── router.js               # Hash-based client-side router + home page render
│   ├── ui.js                   # Global UI: mobile nav, keyboard shortcuts
│   └── app.js                  # Entry point — boots UI + Router
│
├── assets/
│   └── favicon.svg             # SVG favicon
│
└── tests/
    ├── calculator.test.js      # 19 unit tests for emission calculation logic
    ├── utils.test.js           # 34 unit tests for utility functions
    └── store.test.js           # 18 unit tests for store / state management
```

---

## 🔧 Approach & Logic

### Emission Factor Sources

| Category | Formula | Source |
|---|---|---|
| Car travel | `km/week × EF × 52 weeks ÷ 1000` | IPCC AR6 Tier 1 |
| Short-haul flight | `count × 0.25 t` | ICAO / DEFRA |
| Long-haul flight | `count × 1.5 t` | ICAO / DEFRA |
| Electricity | `bill ÷ ₹8.5/kWh × 12 × 0.82 kg CO₂/kWh ÷ 1000` | CEA India FY2023 |
| LPG cooking | `cylinders × 14.2 kg × 2.983 kg CO₂/kg ÷ 1000` | GHG Protocol |
| Diet | Mapped: vegan 1.5t → high-meat 3.3t/yr | FAO lifecycle assessments |
| Shopping | `spend × 12 × 0.00004 kg CO₂/₹` | lifecycle estimation |

### AI Integration Architecture

The chatbot calls the Anthropic API client-side via the platform's managed proxy. The footprint data from the calculator is automatically injected into the first user turn as structured context:

```
[User context — calculated footprint: 4.2 tCO₂/year.
Breakdown: car 1.1t, flights 0.5t, electricity 0.8t, diet 1.5t, shopping 0.3t.]

User question: How can I reduce my car emissions?
```

The conversation history (last 20 turns) is maintained in `Store` and passed in each API call to support multi-turn dialogue.

### State Management

All app state lives in `Store` (js/store.js), a closure-based module that:
- Maintains in-memory state
- Persists to `localStorage` under namespaced keys (`cl_*`)
- Emits events via lightweight pub/sub for cross-module updates
- Provides a clean API: `addActivity`, `getActivityLog`, `saveCalcResult`, etc.

### Routing

`Router` (js/router.js) uses the URL hash (`#calc`, `#tips`, etc.) for navigation, which enables direct linking and back-button support with no server required.

---

## 🚀 Running the Project

```bash
# Clone the repo
git clone https://github.com/<your-username>/carbonlens
cd carbonlens

# Open directly in browser — no build step required
open index.html          # macOS
xdg-open index.html      # Linux
start index.html         # Windows

# Run tests (Node.js required)
node tests/calculator.test.js
node tests/utils.test.js
node tests/store.test.js
```

**No npm, no bundler, no server needed.** The entire app runs as static files.

---

## 🧪 Testing

71 unit tests across 3 test files, runnable with plain Node.js:

| File | Tests | Covers |
|---|---|---|
| `tests/calculator.test.js` | 19 | Emission formulas for all categories |
| `tests/utils.test.js` | 34 | Formatting, colour mapping, date helpers |
| `tests/store.test.js` | 18 | State CRUD, monthly filter, chat history |

All tests use zero dependencies — custom `test()` and `expect()` helpers only.

---

## ♿ Accessibility

- Semantic HTML throughout (`nav`, `main`, `section`, `button`, `label`)
- All interactive elements keyboard-navigable
- `aria-label` on icon-only buttons
- `focus-visible` outline for keyboard users
- `prefers-reduced-motion` disables all animations when requested
- Colour contrast ratios meet WCAG AA on all text elements
- Chat: Enter key to send; Escape closes mobile menu
- Alt+1–6 keyboard shortcuts to jump between sections

---

## 📐 Design System

- **Palette:** Forest `#1a3a2a` · Sage `#7fb069` · Off-white `#f5f0e8` · Earth `#8b5e3c` · Amber `#e8a838`
- **Typography:** Space Grotesk (headings, data) + Inter (body)
- **Tokens:** All values defined as CSS custom properties in `css/tokens.css`
- **Signature element:** Animated Earth Gauge — SVG arc that fills and changes colour

---

## ⚙️ Assumptions

1. Petrol car EF: 0.21 kg CO₂/km (IPCC Tier 1 average)
2. India grid: ₹8.50/kWh retail; 0.82 kg CO₂/kWh (CEA FY2023 — improving yearly)
3. Short-haul flight: 0.25 t includes radiative forcing multiplier
4. Diet emissions: representative annual values from FAO lifecycle assessments
5. Paris target shown (< 2.0 t/person) = IPCC SR1.5 2050 individual budget
6. India percentile uses log-normal approximation (mean 1.9t, σ=0.8t)
7. Activity log CO₂ values are representative estimates, not exact measurements
8. Shopping emission factor (0.04 g CO₂/₹) is a broad lifecycle estimate

---

## 📊 Evaluation Criteria — How Each Is Addressed

| Criterion | Implementation |
|---|---|
| **Code Quality** | Modular JS (11 files, one responsibility each); CSS tokens; consistent naming; no globals except module objects |
| **Security** | No API keys in client code; user data stays in localStorage only; no external data sent except Anthropic API calls |
| **Efficiency** | Zero JS dependencies; single API call per message; localStorage avoids repeated calculation; CSS animations GPU-accelerated |
| **Testing** | 71 unit tests across 3 files; pure functions tested in isolation; zero test framework dependencies |
| **Accessibility** | Semantic HTML, keyboard nav, aria-labels, focus-visible, prefers-reduced-motion, WCAG AA contrast |
| **Problem Statement Alignment** | All three goals met: understand (calculator + compare), track (activity log), reduce (tips + AI advisor) |

---

## 👤 Author

**Hrithika S.**
Virtual: PromptWars Hackathon · Challenge 3 — Carbon Footprint Awareness Platform
