// Updates the "Aplicy journey" counter in README.md.
// Run daily by .github/workflows/update-counter.yml
const fs = require("fs");
const path = require("path");

const JOIN_DATE = new Date("2024-07-01T00:00:00Z");
const README = path.join(__dirname, "..", "README.md");
const START = "<!-- COUNTER:START -->";
const END = "<!-- COUNTER:END -->";

const now = new Date();
const totalSeconds = Math.floor((now - JOIN_DATE) / 1000);
const totalMinutes = Math.floor(totalSeconds / 60);
const totalHours = Math.floor(totalMinutes / 60);
const totalDays = Math.floor(totalHours / 24);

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

const fmt = (n) => n.toLocaleString("en-US");
const badge = (label, value, color) =>
  `<img src="https://img.shields.io/badge/${encodeURIComponent(label)}-${encodeURIComponent(
    fmt(value)
  )}-${color}?style=for-the-badge&labelColor=0d1117" alt="${label}: ${fmt(value)}" />`;

const updated = now.toISOString().slice(0, 10);

const block = `${START}
<div align="center">

### ⏳ ${y} Year${y === 1 ? "" : "s"}, ${m} Month${m === 1 ? "" : "s"}, ${d} Day${d === 1 ? "" : "s"} at Aplicy

${badge("📅 Days", totalDays, "8A2BE2")}
${badge("⏰ Hours", totalHours, "FF6F61")}
${badge("⌛ Minutes", totalMinutes, "00B4D8")}
${badge("⚡ Seconds", totalSeconds, "2EC4B6")}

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
console.log(`Updated: ${totalDays} days (${fmt(totalSeconds)} seconds)`);
