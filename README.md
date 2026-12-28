# Bangle.js Health Retrospective

Turn your [Bangle.js](https://banglejs.com) health data into a shareable
"year in review" card — total steps, daily average, best day, days over
5,000 steps, and monthly bars. Everything runs locally; your health data
never leaves your device/browser.

![Example card](docs/example-card.svg)

## Two ways to use it

### 1. Web tool (no install) — recommended
Open the GitHub Pages version and click **Connect Bangle.js via Bluetooth**:
daily totals are computed on the watch via `require("health")` and only
`[date, steps]` pairs cross to the page, which renders the card for
download/share. Requires Chrome/Edge (Web Bluetooth) and the Health
Tracking app on the watch.

No Bluetooth? The same page (`index.html`, self-contained) also imports files:
- `health-YYYY-M.raw` files from the Health Tracking app — download them
  from your watch via the [App Loader](https://banglejs.com/apps/?id=health)
  ("Download from App" → download month files), or
- a daily CSV with `date,steps` columns (e.g. derived from a Gadgetbridge export).

Then download the card as a 1080×1350 post or 1080×1920 story PNG, or share it directly.

### 2. Bangle.js app
`apps/retrospective/` is a [BangleApps](https://github.com/espruino/BangleApps)-format app:
- On the watch it shows your year in steps (swipe to change year), reading
  daily summaries via `require("health")`.
- Its App Loader interface reads the `health-*.raw` files over Bluetooth
  and renders the same shareable card.

To try it: fork BangleApps, copy `apps/retrospective/` in, enable GitHub
Pages, and install from your own loader. Upstream submission is a PR to
espruino/BangleApps.

## How it works
- `web/core.js` — dependency-free decoder for HEALTH1/HEALTH2 raw files
  (144 ten-minute records/day + daily summary, 8-byte header) and stats.
- `web/card.js` — canvas renderer for the card.
- `test/core.test.js` — `node test/core.test.js`

Steps are as recorded by the watch; wear time varies, so totals are a floor.

## License
MIT
