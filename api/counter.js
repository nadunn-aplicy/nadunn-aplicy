// Vercel serverless function: GET /api/counter
// Returns an SVG showing the time since joining Aplicy, calculated at
// request time in Sri Lanka time. Hours, minutes and seconds keep ticking
// in the viewer's browser, starting from the real current values.

// Sri Lanka time (Asia/Colombo, UTC+05:30, no daylight saving).
// Dates are shifted by this offset so the UTC getters return local values.
const TZ_OFFSET_MS = (5 * 60 + 30) * 60 * 1000;
const JOIN_DATE = new Date(Date.parse("2024-07-01T00:00:00+05:30") + TZ_OFFSET_MS);

const pad = (n) => String(n).padStart(2, "0");

function elapsed(nowMs) {
  const now = new Date(nowMs + TZ_OFFSET_MS);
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
  // Joined at midnight, so hours/minutes/seconds are the local time of day.
  return { y, m, d, h: now.getUTCHours(), min: now.getUTCMinutes(), s: now.getUTCSeconds() };
}

// Layout
const BOX_W = 110;
const BOX_H = 110;
const GAP = 14;
const PAD_X = 20;
const TOP = 20;
const W = PAD_X * 2 + BOX_W * 6 + GAP * 5;
const H = TOP * 2 + BOX_H;
const NUM_Y = 68; // baseline of the number inside a box
const LINE = 60; // vertical step between values in a ticking strip

const boxX = (i) => PAD_X + i * (BOX_W + GAP);

function staticBox(i, value, label) {
  return `
  <g transform="translate(${boxX(i)}, ${TOP})">
    <rect class="box" width="${BOX_W}" height="${BOX_H}" rx="16" />
    <text class="num" x="${BOX_W / 2}" y="${NUM_Y}">${pad(value)}</text>
    <text class="label" x="${BOX_W / 2}" y="${BOX_H - 14}">${label}</text>
  </g>`;
}

// A column of values (0..count-1) that scrolls one step every `step` seconds.
// A negative delay starts the animation at the current value.
function tickingBox(i, label, count, step, delaySeconds, extraClass = "") {
  const strip = Array.from(
    { length: count },
    (_, v) => `<text class="num" x="${BOX_W / 2}" y="${NUM_Y + v * LINE}">${pad(v)}</text>`
  ).join("");
  const duration = count * step;
  return `
  <g transform="translate(${boxX(i)}, ${TOP})">
    <rect class="box ${extraClass}" width="${BOX_W}" height="${BOX_H}" rx="16" />
    <g clip-path="url(#clip)">
      <g style="animation: tick${count} ${duration}s steps(${count}) -${delaySeconds}s infinite">${strip}</g>
    </g>
    <text class="label" x="${BOX_W / 2}" y="${BOX_H - 14}">${label}</text>
  </g>`;
}

function renderSvg(nowMs) {
  const t = elapsed(nowMs);
  const secOfDay = t.h * 3600 + t.min * 60 + t.s;
  const secOfHour = t.min * 60 + t.s;
  const label = `${pad(t.y)} Years ${pad(t.m)} Months ${pad(t.d)} Days at Aplicy`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}">
  <title>${label}</title>
  <defs>
    <linearGradient id="grad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#8A2BE2" />
      <stop offset="50%" stop-color="#00B4D8" />
      <stop offset="100%" stop-color="#2EC4B6" />
    </linearGradient>
    <clipPath id="clip">
      <rect x="0" y="${NUM_Y - 46}" width="${BOX_W}" height="${LINE}" />
    </clipPath>
  </defs>
  <style>
    .box { fill: #0d1117; stroke: url(#grad); stroke-width: 2; }
    .num { font: 700 44px 'Fira Code', 'SF Mono', Menlo, Consolas, monospace; fill: url(#grad); text-anchor: middle; }
    .label { font: 600 12px 'Segoe UI', -apple-system, Helvetica, Arial, sans-serif; fill: #8b949e; text-anchor: middle; letter-spacing: 3px; }
    .pulse { animation: pulse 1s ease-in-out infinite; }
    @keyframes tick24 { from { transform: translateY(0); } to { transform: translateY(-${24 * LINE}px); } }
    @keyframes tick60 { from { transform: translateY(0); } to { transform: translateY(-${60 * LINE}px); } }
    @keyframes pulse { 0%, 100% { stroke-opacity: 1; } 50% { stroke-opacity: 0.35; } }
  </style>
  ${staticBox(0, t.y, "YEARS")}
  ${staticBox(1, t.m, "MONTHS")}
  ${staticBox(2, t.d, "DAYS")}
  ${tickingBox(3, "HRS", 24, 3600, secOfDay)}
  ${tickingBox(4, "MIN", 60, 60, secOfHour)}
  ${tickingBox(5, "SEC", 60, 1, t.s, "pulse")}
</svg>
`;
}

module.exports = (req, res) => {
  res.setHeader("Content-Type", "image/svg+xml; charset=utf-8");
  // Never cache: every profile view should get the current time.
  res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate, max-age=0, s-maxage=0");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("Expires", "0");
  res.status(200).send(renderSvg(Date.now()));
};

module.exports.renderSvg = renderSvg;
