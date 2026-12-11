/* localStorage is optional; private modes can throw, so every call is guarded. */
const KEY = {
  place: "weather.place",
  unit: "weather.unit",
  introSeen: "weather.introSeen",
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

export function markIntroSeen() {
  write(KEY.introSeen, "1");
}

/* The old build had a manual theme toggle. The theme is automatic now,
   so remove the leftover preference on first load. */
export function cleanupLegacy() {
  try { localStorage.removeItem(KEY.legacyTheme); } catch (e) { /* ignore */ }
}
