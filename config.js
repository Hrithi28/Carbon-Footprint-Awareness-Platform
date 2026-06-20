/* js/config.js — App-wide constants and configuration */

const CONFIG = Object.freeze({

  APP_NAME: 'CarbonLens',
  HACKATHON: 'Virtual: PromptWars Hackathon',
  CHALLENGE: 'Challenge 3 — Carbon Footprint Awareness Platform',
  VERSION: '2.0.0',

  /* ── Anthropic API ── */
  API_URL:   'https://api.anthropic.com/v1/messages',
  API_MODEL: 'claude-sonnet-4-6',
  API_MAX_TOKENS: 1024,

  /* ── Emission factors (kg CO₂ per unit) ── */
  EF: {
    CAR_PETROL:  0.21,   // kg CO₂ / km
    CAR_DIESEL:  0.17,
    CAR_HYBRID:  0.11,
    CAR_ELECTRIC: 0.07,
    CAR_NONE:    0,

    FLIGHT_SHORT:  250,  // kg CO₂ per flight (short-haul)
    FLIGHT_LONG:   1500, // kg CO₂ per flight (long-haul)

    PUBLIC_TRANSPORT: 0.03, // kg CO₂ / km (bus/metro average)
    TRAIN: 0.006,           // kg CO₂ / km

    // India grid: CEA FY2023
    ELECTRICITY_KG_PER_KWH: 0.82,
    ELECTRICITY_RS_PER_KWH: 8.5,  // avg retail rate

    LPG_KG_PER_CYLINDER: 14.2,
    LPG_EF: 2.983,   // kg CO₂ per kg LPG (GHG Protocol)
    PNG_EF:  2.204,  // kg CO₂ per kg PNG

    // Diet (tCO₂ / year) — FAO lifecycle estimates
    DIET_VEGAN:      1.5,
    DIET_VEGETARIAN: 1.7,
    DIET_PESCATARIAN:2.0,
    DIET_LOW_MEAT:   2.5,
    DIET_HIGH_MEAT:  3.3,

    // Shopping: lifecycle carbon per ₹ spent
    SHOPPING_KG_PER_RS: 0.00004,  // ~0.8t / ₹20000/month

    // Activity log — kg CO₂ per instance
    ACTIVITIES: {
      car_short:        21,    // 10 km petrol
      car_medium:       84,    // 40 km petrol
      car_long:         210,   // 100 km petrol
      flight_short:     250,
      flight_long:      1500,
      veg_meal:         2,
      meat_meal:        27,
      train_journey:    6,
      cycle:            0,
      ac_day:           12,
      online_shopping:  50,
      hot_shower_long:  1.5,
      laundry_hot:      3.3,
    }
  },

  /* ── Reference benchmarks (tonnes CO₂ / year) ── */
  BENCHMARKS: {
    INDIA_AVG:   1.9,
    GLOBAL_AVG:  4.8,
    PARIS_2050:  2.0,
    USA_AVG:     14.2,
    EU_AVG:      6.8,
    CHINA_AVG:   7.4,
    UK_AVG:      5.5,
  },

  /* ── Gauge scale (t CO₂) at which arc is 100% ── */
  GAUGE_MAX: 15,
  GAUGE_CIRCUMFERENCE: 2 * Math.PI * 72, // r=72

  /* ── localStorage keys ── */
  STORAGE: {
    ACTIVITY_LOG:  'cl_activity_log',
    LAST_CALC:     'cl_last_calc',
    CHAT_HISTORY:  'cl_chat_history',
    USER_PREFS:    'cl_user_prefs',
  },

  /* ── System prompt for AI advisor ── */
  SYSTEM_PROMPT: `You are an expert carbon footprint advisor. Your knowledge spans climate science, sustainable living, renewable energy, and practical eco-actions — with a strong focus on the Indian context (CEA electricity grid, LPG/PNG cooking, local transport, Indian food culture).

Your role: help users understand and reduce their personal carbon footprint. Give practical, specific, actionable advice. Use real numbers and local examples. Keep responses to 2–4 concise paragraphs. Be encouraging and positive, never preachy or alarmist.

Key India-specific facts:
- India per-capita CO₂: ~1.9 t/year (2023, World Bank)
- India electricity grid intensity: ~0.82 kg CO₂/kWh (coal-heavy, improving with solar)
- Global average: 4.8 t/year; Paris target per capita: < 2 t by 2050
- EVs in India charged from grid emit ~65% less lifecycle CO₂ than petrol cars
- Train travel emits ~80% less than equivalent short-haul flights
- Switching from LPG to induction cooking saves ~0.3 t/year and improves indoor air quality
- Going vegetarian from moderate meat-eating saves roughly 0.8 t/year

When the user shares their calculated footprint, personalise your advice to their biggest emission sources. Always end with one clear, immediately actionable next step.`,
});
