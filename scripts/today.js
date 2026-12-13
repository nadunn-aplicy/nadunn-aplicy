// Draws assets/today.svg: "TODAY · SUN, 13 DEC 2026" in Sri Lanka time.
// Run daily at midnight Sri Lanka time by .github/workflows/today.yml
const fs = require("fs");
const path = require("path");

// Sri Lanka time (Asia/Colombo, UTC+05:30, no daylight saving).
// The date is shifted by this offset so the UTC getters return local values.
const TZ_OFFSET_MS = (5 * 60 + 30) * 60 * 1000;
const DAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const OUT = path.join(__dirname, "..", "assets", "today.svg");

const pad = (n) => String(n).padStart(2, "0");
const now = new Date(Date.now() + TZ_OFFSET_MS);
const today = `${DAYS[now.getUTCDay()]}, ${pad(now.getUTCDate())} ${MONTHS[now.getUTCMonth()]} ${now.getUTCFullYear()}`;

const W = 460;
const H = 104;
const PAD = 20;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Today: ${today}">
  <title>Today: ${today}</title>
  <defs>
    <linearGradient id="grad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#8A2BE2" />
      <stop offset="50%" stop-color="#00B4D8" />
      <stop offset="100%" stop-color="#2EC4B6" />
    </linearGradient>
  </defs>
  <style>
    .bar { fill: #0d1117; stroke: url(#grad); stroke-width: 2; animation: pulse 2s ease-in-out infinite; }
    .date { font: 700 26px 'Fira Code', 'SF Mono', Menlo, Consolas, monospace; fill: url(#grad); }
    .tag { font: 700 12px 'Segoe UI', -apple-system, Helvetica, Arial, sans-serif; fill: #0d1117; text-anchor: middle; letter-spacing: 2px; }
    @keyframes pulse { 0%, 100% { stroke-opacity: 1; } 50% { stroke-opacity: 0.45; } }
  </style>
  <rect class="bar" x="${PAD}" y="${PAD}" width="${W - PAD * 2}" height="64" rx="16" />
  <rect x="${PAD + 18}" y="${PAD + 20}" width="74" height="24" rx="12" fill="url(#grad)" />
  <text class="tag" x="${PAD + 55}" y="${PAD + 36}">TODAY</text>
  <text class="date" x="${PAD + 110}" y="${PAD + 42}">${today}</text>
</svg>
`;

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, svg);
console.log(`Today: ${today}`);
