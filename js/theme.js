/* The theme follows the selected city's daylight — no manual toggle.
   On each forecast we keep that city's sunrise/sunset and re-check every
   minute, so the page turns over at sunrise and sunset while it stays open. */
import { el } from "./dom.js";

const META_COLOR = { day: "#bfe4ff", night: "#050a17" };

let theme = "day";
let sun = null;
let timer = null;

export function currentTheme() {
  return theme;
}

export function initTheme() {
  theme = document.documentElement.getAttribute("data-theme") === "night" ? "night" : "day";
  applyTheme(theme);

  if (!timer) {
    timer = window.setInterval(evaluate, 60_000);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) evaluate();
    });
  }
}

export function applyForecastTheme(data) {
  const offset = Number(data.utc_offset_seconds) || 0;
  const dates = data.daily?.time || [];
  const rises = data.daily?.sunrise || [];
  const sets = data.daily?.sunset || [];
  const days = [];

  dates.forEach((date, i) => {
    const rise = timeOfDay(rises[i]);
    const set = timeOfDay(sets[i]);
    if (rise !== null && set !== null) days.push({ date, rise, set });
  });

  sun = {
    offset,
    days,
    fallbackIsDay: Boolean(data.current?.is_day)
  };

  evaluate();
}

function timeOfDay(iso) {
  if (!iso || typeof iso !== "string") return null;
  const time = iso.split("T")[1];
  if (!time) return null;
  const parts = time.split(":");
  const hour = Number(parts[0]);
  const minute = Number(parts[1]);
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return null;
  return hour * 60 + minute;
}

function cityClock() {
  const now = new Date(Date.now() + sun.offset * 1000);
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  const day = String(now.getUTCDate()).padStart(2, "0");
  return {
    date: year + "-" + month + "-" + day,
    minutes: now.getUTCHours() * 60 + now.getUTCMinutes()
  };
}

function localIsDay() {
  const hour = new Date().getHours();
  return hour >= 6 && hour < 18;
}

function evaluate() {
  if (!sun) {
    applyTheme(localIsDay() ? "day" : "night");
    return;
  }

  // Polar day/night can omit sunrise or sunset for a date.
  if (sun.days.length === 0) {
    applyTheme(sun.fallbackIsDay ? "day" : "night");
    return;
  }

  const clock = cityClock();
  const today = sun.days.find((entry) => entry.date === clock.date);
  const isDay = today
    ? clock.minutes >= today.rise && clock.minutes < today.set
    : sun.fallbackIsDay;

  applyTheme(isDay ? "day" : "night");
}

function applyTheme(next) {
  next = next === "night" ? "night" : "day";
  const changed = next !== theme || document.documentElement.getAttribute("data-theme") !== next;
  theme = next;

  document.documentElement.setAttribute("data-theme", next);

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", META_COLOR[next]);

  if (el.themeLabel) {
    el.themeLabel.textContent = next === "night" ? "Auto · Night" : "Auto · Day";
  }
  if (el.themeChip) {
    el.themeChip.setAttribute("title", next === "night"
      ? "Dark theme: it is night in the selected city"
      : "Light theme: it is daytime in the selected city");
  }

  if (changed) {
    document.dispatchEvent(new CustomEvent("themechange", { detail: { theme: next } }));
  }
}
