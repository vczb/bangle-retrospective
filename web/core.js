// Bangle Retrospective core: decode health data + compute stats. No dependencies.
// Works in browser (window.BangleRetro) and Node (module.exports) for tests.
(function (root) {
  "use strict";
  var RECORDS_PER_DAY = 145; // 144 ten-minute records + 1 daily summary
  var HEADER_LEN = 8;

  // Decode one health-YYYY-M.raw file (HEALTH1 or HEALTH2) into daily totals.
  // filename provides year/month. Returns [{date:"YYYY-MM-DD", steps}]
  function decodeRawHealth(filename, bytes) {
    var m = /health-(\d{4})-(\d{1,2})\.raw/.exec(filename || "");
    if (!m) throw new Error("Filename must look like health-YYYY-M.raw: " + filename);
    var year = +m[1], month = +m[2];
    var header = String.fromCharCode.apply(null, bytes.slice(0, 7));
    var recLen = header === "HEALTH2" ? 10 : 4;
    var days = [];
    for (var day = 1; day <= 31; day++) {
      var steps = 0, seen = false;
      for (var i = 0; i < 144; i++) {
        var idx = HEADER_LEN + ((day - 1) * RECORDS_PER_DAY + i) * recLen;
        if (idx + recLen > bytes.length) break;
        var empty = true;
        for (var j = 0; j < recLen; j++) if (bytes[idx + j] !== 0xff) { empty = false; break; }
        if (empty) continue;
        seen = true;
        steps += (bytes[idx] << 8) | bytes[idx + 1];
      }
      if (seen) days.push({ date: iso(year, month, day), steps: steps });
    }
    return days;
  }
  function iso(y, mo, d) {
    return y + "-" + String(mo).padStart(2, "0") + "-" + String(d).padStart(2, "0");
  }

  // Parse a daily CSV with at least date,steps columns (e.g. Gadgetbridge-derived exports).
  function parseDailyCsv(text) {
    var lines = text.trim().split(/\r?\n/);
    var head = lines[0].split(",").map(function (s) { return s.trim().toLowerCase(); });
    var di = head.indexOf("date"), si = head.indexOf("steps");
    if (di < 0 || si < 0) throw new Error("CSV needs date,steps columns");
    var out = [];
    for (var i = 1; i < lines.length; i++) {
      var p = lines[i].split(",");
      if (!p[di]) continue;
      out.push({ date: p[di].trim(), steps: parseInt(p[si], 10) || 0 });
    }
    return out;
  }

  function mergeDays(lists) {
    var map = {};
    lists.forEach(function (l) { l.forEach(function (d) { map[d.date] = Math.max(map[d.date] || 0, d.steps); }); });
    return Object.keys(map).sort().map(function (date) { return { date: date, steps: map[date] }; });
  }

  function computeStats(days, year) {
    var y = days.filter(function (d) { return d.date.slice(0, 4) === String(year); });
    if (!y.length) return null;
    var total = y.reduce(function (a, d) { return a + d.steps; }, 0);
    var best = y.reduce(function (a, d) { return d.steps > a.steps ? d : a; }, y[0]);
    var months = [];
    for (var mo = 1; mo <= 12; mo++) {
      var md = y.filter(function (d) { return +d.date.slice(5, 7) === mo; });
      months.push(md.length ? Math.round(md.reduce(function (a, d) { return a + d.steps; }, 0) / md.length) : 0);
    }
    var lastMonth = y[y.length - 1].date.slice(5, 7);
    return {
      year: year, daysTracked: days.length, daysInYear: y.length,
      totalSteps: total, avgPerDay: Math.round(total / y.length),
      bestDay: best, daysOver5k: y.filter(function (d) { return d.steps >= 5000; }).length,
      daysOver10k: y.filter(function (d) { return d.steps >= 10000; }).length,
      monthlyAvg: months,
      lastMonthAvg: months[+lastMonth - 1],
      lastMonthName: ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][+lastMonth - 1]
    };
  }

  var api = { decodeRawHealth: decodeRawHealth, parseDailyCsv: parseDailyCsv, mergeDays: mergeDays, computeStats: computeStats };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.BangleRetro = api;
})(typeof window !== "undefined" ? window : globalThis);
