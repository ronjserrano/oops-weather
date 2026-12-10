/* Time, place, and unit formatting helpers. */
export function displayName(place) {
  if (!place) return "—";
  if (place.name === "Your location") return "Your location";
  if (place.name === "Pinned location") {
    return "Map point · " + coordLabel(place.lat, place.lon);
  }
  const parts = [place.name];
  if (place.admin1 && place.admin1 !== place.name) parts.push(place.admin1);
  if (place.country) parts.push(place.country);
  return parts.join(", ");
}

export function coordLabel(lat, lon) {
  const ns = lat >= 0 ? "N" : "S";
  const ew = lon >= 0 ? "E" : "W";
  return Math.abs(lat).toFixed(2) + "° " + ns + ", " + Math.abs(lon).toFixed(2) + "° " + ew;
}

export function tempUnit(unit) {
  return unit === "f" ? "°F" : "°C";
}

export function windUnit(unit) {
  return unit === "f" ? "mph" : "km/h";
}

export function parseLocal(iso) {
  const dateTime = iso.split("T");
  const date = dateTime[0].split("-");
  const time = (dateTime[1] || "00:00").split(":");
  return {
    year: Number(date[0]),
    month: Number(date[1]),
    day: Number(date[2]),
    hour: Number(time[0]),
    minute: Number(time[1])
  };
}

export function timeLabel(iso) {
  const p = parseLocal(iso);
  const hour = p.hour % 12 || 12;
  const suffix = p.hour >= 12 ? "PM" : "AM";
  return hour + ":" + String(p.minute).padStart(2, "0") + " " + suffix;
}

export function hourLabel(iso) {
  const p = parseLocal(iso);
  const hour = p.hour % 12 || 12;
  return hour + (p.hour >= 12 ? " PM" : " AM");
}

export function dateLabel(iso) {
  const p = parseLocal(iso);
  const date = new Date(p.year, p.month - 1, p.day, 12);
  return date.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
}

export function weekdayLabel(iso) {
  const p = parseLocal(iso);
  const date = new Date(p.year, p.month - 1, p.day, 12);
  return date.toLocaleDateString(undefined, { weekday: "short" });
}

export function currentHourIndex(data) {
  const key = data.current.time.slice(0, 13);
  for (let i = 0; i < data.hourly.time.length; i++) {
    if (data.hourly.time[i].slice(0, 13) === key) return i;
  }
  return 0;
}
