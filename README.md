# weather

A simple, dependency-free weather forecast site with a day/night theme.

- Search any city, or use your location
- Current conditions, the next 12 hours, and the next 6 days
- Light theme for daylight, dark theme for night — driven by the weather at the selected city, with a manual toggle
- Remembers your last city, theme choice, and °C/°F preference in the browser
- No framework, no build step, no API key

## Run locally

```bash
python -m http.server 8000
```

Then open http://localhost:8000.

## Deploy

Push to `main` and enable GitHub Pages:

1. Repository → Settings → Pages
2. Source: **Deploy from a branch**
3. Branch: `main`, folder: `/ (root)`
4. Save

The site is published at `https://<username>.github.io/weather/`.

## How it works

| File | Purpose |
|---|---|
| `index.html` | Page shell and the four UI states (empty, loading, error, weather) |
| `css/style.css` | Design tokens, day/night skies, layout, components |
| `js/weather.js` | Small wrapper around the Open-Meteo geocoding and forecast APIs |
| `js/app.js` | Search, geolocation, theme, storage, and rendering |

Weather data comes from [Open-Meteo](https://open-meteo.com/) — free, keyless, and CORS-enabled. City search uses their geocoding endpoint; the forecast uses their forecast endpoint with `timezone=auto`, so every time shown is local to the selected city.

The day/night default uses Open-Meteo's `is_day` flag for the current hour. A manual toggle overrides it and is saved in `localStorage`.

## Themes

The two skies are recreated with CSS gradients (blue day sky with sun and clouds, deep starfield at night) so there are no image downloads. To use photos instead, replace the two `.sky__layer` backgrounds in `css/style.css` — the comment at the top shows the exact lines.
