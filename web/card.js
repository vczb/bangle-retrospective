// Canvas renderer for the retrospective card (1080x1350 post, 1080x1920 story).
(function (root) {
  "use strict";
  function fmt(n) { return n.toLocaleString("en-US"); }
  function drawCard(canvas, s, opts) {
    opts = opts || {};
    var story = !!opts.story;
    canvas.width = 1080; canvas.height = story ? 1920 : 1350;
    var ctx = canvas.getContext("2d"), oy = story ? 240 : 0;
    var lime = "#d7ff5a", cream = "#f5f2e6", muted = "#aabeb0", card = "#122c22";
    ctx.fillStyle = "#0a1a14"; ctx.fillRect(0, 0, 1080, canvas.height);
    ctx.fillStyle = "#123c2a";
    [[930, 80 + oy, 260], [980, 180 + oy, 150]].forEach(function (c) {
      ctx.beginPath(); ctx.arc(c[0], c[1], c[2], 0, 7); ctx.fill();
    });
    function text(t, x, y, size, color, bold) {
      ctx.fillStyle = color; ctx.font = (bold ? "bold " : "") + size + "px system-ui, sans-serif";
      ctx.fillText(t, x, y + oy);
    }
    function rr(x, y, w, h, r, fill) {
      ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y + oy, w, h, r); ctx.fill();
    }
    text("MY " + s.year, 70, 100, 34, lime, true);
    text("Health", 70, 205, 104, cream, true);
    text("Retrospective", 70, 315, 104, cream, true);
    text(s.daysInYear + " days tracked in " + s.year + " with Bangle.js", 72, 368, 30, muted);
    rr(70, 410, 940, 230, 28, lime);
    text("STEPS IN " + s.year, 110, 472, 30, "#143223", true);
    var big = s.totalSteps >= 1e6 ? (s.totalSteps / 1e6).toFixed(2) + "M" : fmt(s.totalSteps);
    text(big, 105, 600, 118, "#0a1a14", true);
    text(fmt(s.totalSteps) + " steps", 570, 565, 32, "#143223");
    text("recorded this year", 570, 605, 32, "#143223");
    var best = new Date(s.bestDay.date + "T12:00:00");
    var stats = [
      [fmt(s.avgPerDay), "avg steps / day · " + s.daysInYear + " days tracked"],
      [fmt(s.bestDay.steps), "best day · " + best.toLocaleDateString("en-US", { month: "short", day: "numeric" })],
      [s.daysOver5k + " days", "over 5,000 steps"],
      [fmt(s.lastMonthAvg), "avg / day in " + s.lastMonthName]
    ];
    stats.forEach(function (st, i) {
      var x = 70 + (i % 2) * 480, y = 680 + Math.floor(i / 2) * 190;
      rr(x, y, 460, 165, 24, card);
      text(st[0], x + 36, y + 82, 58, cream, true);
      text(st[1], x + 38, y + 130, 28, muted);
    });
    text("MONTH BY MONTH", 70, 1112, 28, lime, true);
    text("Monthly average steps", 70, 1149, 27, muted);
    var max = Math.max.apply(null, s.monthlyAvg.concat([1]));
    var months = "JFMAMJJASOND".split("");
    s.monthlyAvg.forEach(function (v, i) {
      var h = Math.max(4, v / max * 92), x = 78 + i * 76;
      rr(x, 1285 - h, 58, h, 8, v === max ? lime : "#468c64");
      text(months[i], x + 18, 1317, 22, muted, true);
    });
    if (story) {
      ctx.fillStyle = lime; ctx.font = "bold 38px system-ui, sans-serif";
      ctx.fillText("Open-source watch. My data, my rules.", 70, 1650);
      ctx.fillStyle = cream; ctx.font = "34px system-ui, sans-serif";
      ctx.fillText("Strong finish — let's keep it going.", 70, 1715);
      ctx.fillStyle = muted; ctx.font = "28px system-ui, sans-serif";
      ctx.fillText("#BangleJS  #QuantifiedSelf  #Retrospective" + s.year, 70, 1790);
    }
    return canvas;
  }
  var api = { drawCard: drawCard };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.BangleCard = api;
})(typeof window !== "undefined" ? window : globalThis);
