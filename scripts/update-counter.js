// Updates the "Aplicy journey" counter: assets/counter.svg and README.md.
// Run daily by .github/workflows/update-counter.yml
//
// Years, months and days are recalculated on every run.
// The seconds box is a CSS animation that ticks 00 -> 59 on a loop
// (a README image can't know the viewer's current time).
const fs = require("fs");
const path = require("path");

const JOIN_DATE = new Date("2024-07-01T00:00:00Z");
const ROOT = path.join(__dirname, "..");
const README = path.join(ROOT, "README.md");
const SVG = path.join(ROOT, "assets", "counter.svg");
const START = "<!-- COUNTER:START -->";
const END = "<!-- COUNTER:END -->";

const now = new Date();

// Calendar breakdown: years, months, days
let y = now.getUTCFullYear() - JOIN_DATE.getUTCFullYear();
let m = now.getUTCMonth() - JOIN_DATE.getUTCMonth();
let d = now.getUTCDate() - JOIN_DATE.getUTCDate();
if (d < 0) {
  m -= 1;
  d += new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 0)).getUTCDate();
}
if (m < 0) {
  y -= 1;
  m += 12;
}

const pad = (n) => String(n).padStart(2, "0");
const updated = now.toISOString().slice(0, 10);

// ---------- SVG ----------
const BOX_W = 140;
const BOX_H = 110;
const GAP = 20;
const PAD_X = 30;
const TOP = 30;
const W = PAD_X * 2 + BOX_W * 4 + GAP * 3;
const H = TOP + BOX_H + 30;
const NUM_Y = 70; // baseline of the number inside a box
const LINE = 60; // vertical step between seconds in the ticking strip

const boxX = (i) => PAD_X + i * (BOX_W + GAP);

const staticBox = (i, value, label) => `
  <g transform="translate(${boxX(i)}, ${TOP})">
    <rect class="box" width="${BOX_W}" height="${BOX_H}" rx="16" />
    <text class="num" x="${BOX_W / 2}" y="${NUM_Y}">${value}</text>
    <text class="label" x="${BOX_W / 2}" y="${BOX_H - 14}">${label}</text>
  </g>`;

const secondsStrip = Array.from(
  { length: 60 },
  (_, s) => `<text class="num" x="${BOX_W / 2}" y="${NUM_Y + s * LINE}">${pad(s)}</text>`
).join("\n        ");

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${pad(y)} Years ${pad(m)} Months ${pad(d)} Days at Aplicy">
  <title>${pad(y)} Years ${pad(m)} Months ${pad(d)} Days at Aplicy</title>
  <defs>
    <linearGradient id="grad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#8A2BE2" />
      <stop offset="50%" stop-color="#00B4D8" />
      <stop offset="100%" stop-color="#2EC4B6" />
    </linearGradient>
    <clipPath id="secClip">
      <rect x="0" y="${NUM_Y - 46}" width="${BOX_W}" height="${LINE}" />
    </clipPath>
  </defs>
  <style>
    .box { fill: #0d1117; stroke: url(#grad); stroke-width: 2; }
    .num { font: 700 44px 'Fira Code', 'SF Mono', Menlo, Consolas, monospace; fill: url(#grad); text-anchor: middle; }
    .label { font: 600 13px 'Segoe UI', -apple-system, Helvetica, Arial, sans-serif; fill: #8b949e; text-anchor: middle; letter-spacing: 3px; }
    .tick { animation: tick 60s steps(60) infinite; }
    .pulse { animation: pulse 1s ease-in-out infinite; }
    @keyframes tick { from { transform: translateY(0); } to { transform: translateY(-${60 * LINE}px); } }
    @keyframes pulse { 0%, 100% { stroke-opacity: 1; } 50% { stroke-opacity: 0.35; } }
  </style>
  ${staticBox(0, pad(y), "YEARS")}
  ${staticBox(1, pad(m), "MONTHS")}
  ${staticBox(2, pad(d), "DAYS")}
  <g transform="translate(${boxX(3)}, ${TOP})">
    <rect class="box pulse" width="${BOX_W}" height="${BOX_H}" rx="16" />
    <g clip-path="url(#secClip)">
      <g class="tick">
        ${secondsStrip}
      </g>
    </g>
    <text class="label" x="${BOX_W / 2}" y="${BOX_H - 14}">SEC</text>
  </g>
</svg>
`;

fs.mkdirSync(path.dirname(SVG), { recursive: true });
fs.writeFileSync(SVG, svg);

// ---------- README ----------
const block = `${START}
<div align="center">

<img src="./assets/counter.svg" alt="${pad(y)} Years ${pad(m)} Months ${pad(d)} Days at Aplicy" />

<sub>🚀 Joined on <b>01 July 2024</b> · 🔄 Auto-updated daily · Last update: <b>${updated}</b></sub>

</div>
${END}`;

const readme = fs.readFileSync(README, "utf8");
const pattern = new RegExp(`${START}[\\s\\S]*?${END}`);
if (!pattern.test(readme)) {
  console.error("Counter markers not found in README.md");
  process.exit(1);
}
fs.writeFileSync(README, readme.replace(pattern, block));
console.log(`Updated: ${pad(y)} Years ${pad(m)} Months ${pad(d)} Days`);
