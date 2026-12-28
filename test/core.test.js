const assert = require("assert");
const core = require("../web/core.js");
// synthetic HEALTH2 file: Jan 2026, day1 = 100+200 steps, day2 = 5000
function makeRaw() {
  const rec = 10, buf = new Uint8Array(8 + 145 * 31 * rec).fill(0xff);
  buf.set([... "HEALTH2\0"].map(c => c.charCodeAt(0)), 0);
  const put = (day, slot, steps) => { const i = 8 + ((day - 1) * 145 + slot) * rec; buf[i] = steps >> 8; buf[i + 1] = steps & 255; for (let j = 2; j < rec; j++) buf[i + j] = 0; };
  put(1, 0, 100); put(1, 1, 200); put(2, 0, 5000);
  return buf;
}
const days = core.decodeRawHealth("health-2026-1.raw", makeRaw());
assert.deepStrictEqual(days, [{ date: "2026-01-01", steps: 300 }, { date: "2026-01-02", steps: 5000 }]);
const csv = core.parseDailyCsv("date,steps,hr_avg\n2026-01-03,7000,80\n2026-02-01,1000,75\n");
const stats = core.computeStats(core.mergeDays([days, csv]), 2026);
assert.strictEqual(stats.totalSteps, 13300);
assert.strictEqual(stats.bestDay.steps, 7000);
assert.strictEqual(stats.monthlyAvg[0], Math.round((300 + 5000 + 7000) / 3));
console.log("all tests passed", stats);
