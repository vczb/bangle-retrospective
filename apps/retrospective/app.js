// Health Retrospective: year-in-steps summary on the watch.
// Reads daily summaries via require("health") (Health Tracking app).
var year = new Date().getFullYear();

function fmt(n) { return ("" + Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

function show() {
  var total = 0, days = 0, best = 0, bestDay = "", months = new Array(12).fill(0), monthDays = new Array(12).fill(0);
  var health = require("health");
  for (var mo = 0; mo < 12; mo++) {
    (function (mo) {
      health.readDailySummaries(new Date(year, mo, 1), function (r) {
        if (!r.steps) return;
        total += r.steps; days++;
        months[mo] += r.steps; monthDays[mo]++;
        if (r.steps > best) { best = r.steps; bestDay = (mo + 1) + "/" + r.day; }
      });
    })(mo);
  }
  // today is not in the daily summaries yet
  try { var today = Bangle.getHealthStatus("day").steps; if (today) { total += today; } } catch (e) {}
  g.clear();
  g.setFont("Vector", 22).setFontAlign(0, -1);
  g.drawString(year + " in steps", 88, 8);
  g.setFont("Vector", 34);
  g.drawString(fmt(total), 88, 38);
  g.setFont("6x8", 2);
  var lines = [
    "avg " + fmt(days ? total / days : 0) + "/day",
    "best " + fmt(best) + " (" + bestDay + ")",
    days + " days tracked",
    "",
    "Swipe: change year",
    "Card image: App Loader"
  ];
  lines.forEach(function (l, i) { g.drawString(l, 88, 84 + i * 14); });
  // monthly bars
  var max = 1;
  for (var i = 0; i < 12; i++) if (monthDays[i]) max = Math.max(max, months[i] / monthDays[i]);
  for (i = 0; i < 12; i++) {
    var h = monthDays[i] ? (months[i] / monthDays[i]) / max * 18 : 0;
    g.fillRect(14 + i * 13, 172 - h, 22 + i * 13, 172);
  }
}
Bangle.on("swipe", function (dir) { year += dir > 0 ? -1 : 1; show(); });
setWatch(function () { load(); }, BTN1);
g.clear(); show();
