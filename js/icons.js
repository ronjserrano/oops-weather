/* Weather-code labels and the little SVG icon set. */
const LABELS = {
  0: "Clear sky", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
  45: "Fog", 48: "Freezing fog",
  51: "Light drizzle", 53: "Drizzle", 55: "Heavy drizzle",
  56: "Freezing drizzle", 57: "Heavy freezing drizzle",
  61: "Light rain", 63: "Rain", 65: "Heavy rain",
  66: "Freezing rain", 67: "Heavy freezing rain",
  71: "Light snow", 73: "Snow", 75: "Heavy snow", 77: "Snow grains",
  80: "Light showers", 81: "Showers", 82: "Heavy showers",
  85: "Snow showers", 86: "Heavy snow showers",
  95: "Thunderstorm", 96: "Thunderstorm with hail", 99: "Thunderstorm with heavy hail"
};

export function conditionFor(code) {
  return LABELS[code] || "Unknown conditions";
}

function groupFor(code) {
  if (code === 0 || code === 1) return "clear";
  if (code === 2) return "partly";
  if (code === 3) return "cloud";
  if (code === 45 || code === 48) return "fog";
  if (code >= 51 && code <= 57) return "drizzle";
  if (code >= 61 && code <= 67) return "rain";
  if (code >= 71 && code <= 77) return "snow";
  if (code >= 80 && code <= 82) return "showers";
  if (code === 85 || code === 86) return "snow";
  if (code >= 95) return "storm";
  return "clear";
}

const SUN = '<circle cx="32" cy="32" r="11" fill="var(--sun)"/>' +
  '<g stroke="var(--sun)" stroke-width="3" stroke-linecap="round">' +
  '<line x1="32" y1="8" x2="32" y2="15"/><line x1="32" y1="49" x2="32" y2="56"/>' +
  '<line x1="8" y1="32" x2="15" y2="32"/><line x1="49" y1="32" x2="56" y2="32"/>' +
  '<line x1="15" y1="15" x2="20" y2="20"/><line x1="44" y1="44" x2="49" y2="49"/>' +
  '<line x1="49" y1="15" x2="44" y2="20"/><line x1="20" y1="44" x2="15" y2="49"/>' +
  '</g>';

const SUN_SMALL = '<circle cx="24" cy="23" r="8" fill="var(--sun)"/>' +
  '<g stroke="var(--sun)" stroke-width="2.4" stroke-linecap="round">' +
  '<line x1="24" y1="9" x2="24" y2="13"/><line x1="24" y1="33" x2="24" y2="37"/>' +
  '<line x1="10" y1="23" x2="14" y2="23"/><line x1="34" y1="23" x2="38" y2="23"/>' +
  '<line x1="14" y1="13" x2="17" y2="16"/><line x1="31" y1="30" x2="34" y2="33"/>' +
  '</g>';

const MOON = '<path d="M41 9a23 23 0 1 0 13.5 34.5A25 25 0 0 1 41 9Z" fill="var(--moon)"/>';

const MOON_SMALL = '<path d="M31 12a12.5 12.5 0 1 0 8.5 21.5A13 13 0 0 1 31 12Z" fill="var(--moon)"/>';

const CLOUD = '<path d="M19 46h27a9 9 0 0 0 .8-18 14 14 0 0 0-26.4-2.6A9.6 9.6 0 0 0 19 46Z" fill="var(--cloud)"/>';

const PARTLY_DAY = SUN_SMALL + '<path d="M22 50h23a8 8 0 0 0 .7-16 12.5 12.5 0 0 0-23.6-2.3A8.6 8.6 0 0 0 22 50Z" fill="var(--cloud)"/>';

const PARTLY_NIGHT = MOON_SMALL + '<path d="M22 50h23a8 8 0 0 0 .7-16 12.5 12.5 0 0 0-23.6-2.3A8.6 8.6 0 0 0 22 50Z" fill="var(--cloud)"/>';

const FOG = CLOUD +
  '<g stroke="var(--muted)" stroke-width="2.6" stroke-linecap="round" opacity=".75">' +
  '<line x1="18" y1="52" x2="46" y2="52"/><line x1="23" y1="57" x2="41" y2="57"/>' +
  '</g>';

const DRIZZLE = CLOUD +
  '<g stroke="var(--rain)" stroke-width="2.6" stroke-linecap="round">' +
  '<line x1="25" y1="50" x2="23" y2="55"/><line x1="33" y1="50" x2="31" y2="55"/>' +
  '<line x1="41" y1="50" x2="39" y2="55"/>' +
  '</g>';

const RAIN = CLOUD +
  '<g stroke="var(--rain)" stroke-width="3" stroke-linecap="round">' +
  '<line x1="24" y1="50" x2="21" y2="58"/><line x1="33" y1="50" x2="30" y2="58"/>' +
  '<line x1="42" y1="50" x2="39" y2="58"/>' +
  '</g>';

const SNOW = CLOUD +
  '<g fill="var(--rain)">' +
  '<circle cx="24" cy="53" r="2.1"/><circle cx="33" cy="56" r="2.1"/>' +
  '<circle cx="42" cy="53" r="2.1"/>' +
  '</g>';

const BOLT = CLOUD + '<path d="M34 44 27 57h6l-3.5 8.5L41 51h-6.5l4-7Z" fill="var(--sun)"/>';

function wrap(inner) {
  return '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">' + inner + '</svg>';
}

export function iconFor(code, isDay) {
  switch (groupFor(code)) {
    case "partly": return wrap(isDay ? PARTLY_DAY : PARTLY_NIGHT);
    case "cloud": return wrap(CLOUD);
    case "fog": return wrap(FOG);
    case "drizzle": return wrap(DRIZZLE);
    case "rain":
    case "showers": return wrap(RAIN);
    case "snow": return wrap(SNOW);
    case "storm": return wrap(BOLT);
    default: return wrap(isDay ? SUN : MOON);
  }
}
