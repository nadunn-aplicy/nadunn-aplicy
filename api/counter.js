// Vercel serverless function: GET /api/counter
// Returns an SVG with today's date and a running clock in Sri Lanka time,
// calculated at request time. The clock keeps ticking in the viewer's
// browser, starting from the real current time.

// Sri Lanka time (Asia/Colombo, UTC+05:30, no daylight saving).
// The date is shifted by this offset so the UTC getters return local values.
const TZ_OFFSET_MS = (5 * 60 + 30) * 60 * 1000;

const DAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

const pad = (n) => String(n).padStart(2, "0");

// Layout
const W = 760;
const H = 104;
const PAD = 20;
const BAR_H = 64;
const BASE = PAD + 43; // text baseline inside the bar
const LINE = 40; // vertical step between values in a ticking strip

// A column of values 0..count-1 centred at (cx, BASE) that scrolls one step
// every `step` seconds. A negative delay starts it at the current value.
function strip(cx, count, step, delaySeconds) {
  const values = Array.from(
    { length: count },
    (_, v) => `<text class="clock" x="0" y="${v * LINE}">${pad(v)}</text>`
  ).join("");
  return `<g transform="translate(${cx}, ${BASE})" clip-path="url(#clip)"><g style="animation: tick${count} ${count * step}s steps(${count}) -${delaySeconds}s infinite">${values}</g></g>`;
}

function renderSvg(nowMs) {
  const now = new Date(nowMs + TZ_OFFSET_MS);
  const h = now.getUTCHours();
  const m = now.getUTCMinutes();
  const s = now.getUTCSeconds();
  const today = `${DAYS[now.getUTCDay()]}, ${pad(now.getUTCDate())} ${MONTHS[now.getUTCMonth()]} ${now.getUTCFullYear()}`;
  const label = `Today ${today}, ${pad(h)}:${pad(m)}:${pad(s)} Sri Lanka time`;

  // Clock "HH:MM:SS", right-aligned in the bar.
  const c = W - PAD - 150;
  const kf = (count) =>
    `@keyframes tick${count} { from { transform: translateY(0); } to { transform: translateY(-${count * LINE}px); } }`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}">
  <title>${label}</title>
  <defs>
    <linearGradient id="grad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#8A2BE2" />
      <stop offset="50%" stop-color="#00B4D8" />
      <stop offset="100%" stop-color="#2EC4B6" />
    </linearGradient>
    <clipPath id="clip"><rect x="-20" y="-30" width="40" height="${LINE}" /></clipPath>
  </defs>
  <style>
    .bar { fill: #0d1117; stroke: url(#grad); stroke-width: 2; animation: pulse 2s ease-in-out infinite; }
    .clock { font: 700 30px 'Fira Code', 'SF Mono', Menlo, Consolas, monospace; fill: url(#grad); text-anchor: middle; }
    .date { font: 700 24px 'Fira Code', 'SF Mono', Menlo, Consolas, monospace; fill: #e6edf3; }
    .tag { font: 700 12px 'Segoe UI', -apple-system, Helvetica, Arial, sans-serif; fill: #0d1117; text-anchor: middle; letter-spacing: 2px; }
    .blink { animation: blink 1s steps(2) infinite; }
    ${kf(24)}
    ${kf(60)}
    @keyframes pulse { 0%, 100% { stroke-opacity: 1; } 50% { stroke-opacity: 0.45; } }
    @keyframes blink { 0% { opacity: 1; } 100% { opacity: 0.25; } }
  </style>
  <rect class="bar" x="${PAD}" y="${PAD}" width="${W - PAD * 2}" height="${BAR_H}" rx="16" />
  <rect x="${PAD + 18}" y="${PAD + 20}" width="74" height="24" rx="12" fill="url(#grad)" />
  <text class="tag" x="${PAD + 55}" y="${PAD + 36}">TODAY</text>
  <text class="date" x="${PAD + 108}" y="${PAD + 41}">${today}</text>
  ${strip(c, 24, 3600, h * 3600 + m * 60 + s)}
  <text class="clock blink" x="${c + 27}" y="${BASE - 2}">:</text>
  ${strip(c + 54, 60, 60, m * 60 + s)}
  <text class="clock blink" x="${c + 81}" y="${BASE - 2}">:</text>
  ${strip(c + 108, 60, 1, s)}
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
