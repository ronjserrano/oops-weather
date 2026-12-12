# Oops! Weather

A simple, fast weather forecast with a rain-radar map. No framework, no API key, no backend.

- A short first-visit intro with the purpose, data sources, disclaimer, and privacy note
- Search any city, or use your location
- Current conditions, the next 12 hours, and the next 6 days
- Split layout: weather on the left, a sticky map on the right
- Animated **RainViewer** radar with play/pause (pause stops the loop and tile requests)
- Click anywhere on the map to load that point's forecast
- Automatic day/night theme: the whole page and the map tiles follow the selected city's daylight
- A header theme control: **Auto**, **Day**, or **Night**, with a label showing whether Auto is following city solar time or the device clock
- The intro starts plain, then matches your local day/night sky only if you choose to share location
- Remembers your last city and °C/°F preference in the browser
- Desktop-first for now: phones get a short "open a wider window" note

### Small screens

The layout is desktop-first for now. Below 900px the app is replaced by a short
notice, so the split map and the hour strip never get squeezed into a phone
width. When the mobile version is ready, the `@media (max-width: 900px)` block
in `css/responsive.css` is the first thing to replace.

## Run locally

```bash
node build.mjs
python -m http.server 8000
```

Then open http://localhost:8000.

`index.html` is generated from `src/layout.html` and `src/sections/*.html`. Edit the source files, run `node build.mjs`, then reload. Node 18+ is enough; there are no dependencies.

## Deploy

Push to `main` and enable GitHub Pages:

1. Repository → Settings → Pages
2. Source: **Deploy from a branch**
3. Branch: `main`, folder: `/ (root)`
4. Save

The site is published at `https://<username>.github.io/oops-weather/`.

## Structure

| Path | Purpose |
|---|---|
| `src/layout.html` | Page shell, stylesheet/script order, include directives |
| `src/sections/header.html` | Brand, theme indicator, and Auto/Day/Night control |
| `src/sections/search.html` | City search and "use my location" |
| `src/sections/state-*.html` | Empty, loading, and error states |
| `src/sections/weather.html` | Weather wrapper |
| `src/sections/current.html` | Current conditions and facts |
| `src/sections/hourly.html` | Next-hours strip |
| `src/sections/daily.html` | Next-days list |
| `src/sections/map.html` | Map panel and radar controls |
| `src/sections/footer.html` | Credits and unit toggle |
| `src/sections/intro.html` | First-visit intro, optional location, about/disclaimer |
| `src/sections/mobile-note.html` | Small-screen "open a wider window" notice |
| `build.mjs` | Zero-dependency include expander |
| `index.html` | Generated, committed page served by GitHub Pages |
| `css/tokens.css` | Day/night design tokens |
| `css/base.css` | Reset, body, focus, utilities |
| `css/sky.css` | CSS daylight sky and starfield |
| `css/layout.css` | Header, split shell, sticky map column |
| `css/components.css` | Cards, buttons, chips, states, footer |
| `css/current.css`, `hourly.css`, `daily.css` | Section styles |
| `css/map.css` | Map panel, Leaflet theme, radar marker |
| `css/intro.css` | Intro gate: plain paper, then the matched day/night sky |
| `css/responsive.css` | Desktop-only small-screen notice and reduced motion |
| `js/app.js` | Bootstraps and wires the modules together |
| `js/weather.js` | Open-Meteo geocoding and forecast wrapper |
| `js/storage.js` | Last city, unit, theme mode, and intro-seen preference |
| `js/theme.js` | Day/night theme, Auto/Day/Night mode, and minute re-check |
| `js/format.js` | Time, place, and unit formatting |
| `js/icons.js` | Weather-code labels and SVG icons |
| `js/sky.js` | Generated starfield |
| `js/search.js` | Search form, chips, geolocation |
| `js/intro.js` | Intro gate, optional location match, continue hand-off |
| `js/current.js`, `hourly.js`, `daily.js` | Section renderers |
| `js/map.js` | Leaflet, Esri gray tiles, RainViewer radar, click-to-forecast |
| `js/vendor/leaflet.*` | Vendored Leaflet 1.9.4 (BSD-2-Clause) |

## Data and theme

Weather and city search come from [Open-Meteo](https://open-meteo.com/) — free, keyless, and CORS-enabled. The forecast uses `timezone=auto`, so every time shown is local to the selected city.

The theme follows the selected city by default. `js/theme.js` stores the city's `is_day` flag plus its local sunrise and sunset, then re-checks every minute. Day shows the blue sky and light map tiles; night shows the starfield and dark map tiles.

The header control offers **Auto**, **Day**, and **Night**. The chip beside it states what is driving the theme: **City solar time** when Auto has a forecast, **Device time** before a city loads, or **Manual override** for a pinned choice. A pinned mode is saved in `localStorage` as `weather.themeMode` and survives reloads until Auto is selected again.

The map uses Leaflet with keyless Esri Light Gray and Dark Gray tiles — light for day, dark for night — and RainViewer's public radar frames from the last two hours. RainViewer's public tiles stop at zoom 7, so Leaflet scales them up at closer zooms. Only the latest radar frame loads until you press play; pause clears the interval so a paused map is idle. Attribution is shown in the map corner.

## Intro and privacy

On a first visit (desktop only), `js/intro.js` shows a plain "paper" intro with the purpose, data sources, disclaimer, and privacy note. The weather app and its map do not load until the visitor presses **Continue**.

**Use my location** is optional. Pressing it asks the browser for permission, loads that point's forecast, and matches the intro background to that location's real day/night state using the same `is_day` + sunrise/sunset logic as the app. If permission is denied or the forecast fails, the intro stays plain and **Continue** still works. Location is only saved as the current city after Continue.

The intro is skipped on phones (they get the desktop-only notice) and after the first Continue via the `weather.introSeen` localStorage key. Returning visitors can reopen it from the footer’s **About this site** button. There is no account, no backend, and no analytics.

## Skies

The two skies are recreated with CSS gradients (blue day sky with sun and clouds, deep starfield at night) so there are no image downloads. To use photos instead, replace the two `.sky__layer` backgrounds in `css/sky.css` — the comment at the top shows the exact lines.
