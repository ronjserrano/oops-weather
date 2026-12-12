/* localStorage is optional; private modes can throw, so every call is guarded. */
const KEY = {
  place: "weather.place",
  unit: "weather.unit",
  introSeen: "weather.introSeen",
  themeMode: "weather.themeMode",
  legacyTheme: "weather.theme"
};

function read(key) {
  try { return localStorage.getItem(key); } catch (e) { return null; }
}

function write(key, value) {
  try { localStorage.setItem(key, value); } catch (e) { /* ignore */ }
}

export function readPlace() {
  try {
    const raw = read(KEY.place);
    if (!raw) return null;
    const place = JSON.parse(raw);
    if (!place || typeof place.lat !== "number" || typeof place.lon !== "number") return null;
    return place;
  } catch (e) {
    return null;
  }
}

export function savePlace(place) {
  write(KEY.place, JSON.stringify(place));
}

export function readUnit() {
  return read(KEY.unit) === "f" ? "f" : "c";
}

export function saveUnit(unit) {
  write(KEY.unit, unit === "f" ? "f" : "c");
}

/* "auto" follows the chosen city's daylight; "day" and "night" pin a theme. */
export function readThemeMode() {
  const mode = read(KEY.themeMode);
  return mode === "day" || mode === "night" ? mode : "auto";
}

export function saveThemeMode(mode) {
  write(KEY.themeMode, mode === "day" || mode === "night" ? mode : "auto");
}

export function markIntroSeen() {
  write(KEY.introSeen, "1");
}

/* The old build stored its theme under weather.theme. Remove that leftover;
   the current Auto/Day/Night choice lives in weather.themeMode. */
export function cleanupLegacy() {
  try { localStorage.removeItem(KEY.legacyTheme); } catch (e) { /* ignore */ }
}
