/* The theme follows the selected city's daylight by default. Visitors can pin
   Day or Night from the header; Auto follows the city again. On every forecast
   we keep that city's sunrise/sunset and re-check each minute, so Auto turns
   over at sunrise and sunset while the page stays open. */
import { el } from "./dom.js";
import { readThemeMode, saveThemeMode } from "./storage.js";

const META_COLOR = { day: "#bfe4ff", night: "#050a17" };

let theme = "day";
let mode = "auto";
let sun = null;
let cityDay = null;
let timer = null;

export function currentTheme() {
  return theme;
}

export function initTheme() {
  mode = readThemeMode();
  theme = document.documentElement.getAttribute("data-theme") === "night" ? "night" : "day";

  bindModeButtons();
  evaluate();

  if (!timer) {
    timer = window.setInterval(evaluate, 60_000);
    document.addEventListener("visibilitychange", function () {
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

  dates.forEach(function (date, i) {
    const rise = timeOfDay(rises[i]);
    const set = timeOfDay(sets[i]);
    if (rise !== null && set !== null) days.push({ date: date, rise: rise, set: set });
  });

  sun = {
    offset: offset,
    days: days,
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
  let nextCityDay = null;

  if (sun) {
    if (sun.days.length === 0) {
      // Polar day/night can omit sunrise or sunset for a date.
      nextCityDay = sun.fallbackIsDay;
    } else {
      const clock = cityClock();
      const today = sun.days.find(function (entry) { return entry.date === clock.date; });
      nextCityDay = today
        ? clock.minutes >= today.rise && clock.minutes < today.set
        : sun.fallbackIsDay;
    }
  }

  let nextTheme;
  if (mode === "day" || mode === "night") nextTheme = mode;
  else if (nextCityDay === null) nextTheme = localIsDay() ? "day" : "night";
  else nextTheme = nextCityDay ? "day" : "night";

  const cityChanged = nextCityDay !== cityDay;
  cityDay = nextCityDay;

  applyTheme(nextTheme);

  /* Keep the city's Day/Night pill honest even when a manual theme is pinned. */
  if (cityChanged) {
    document.dispatchEvent(new CustomEvent("daylightchange", { detail: { isDay: cityDay } }));
  }
}

function setMode(next) {
  mode = next === "day" || next === "night" ? next : "auto";
  saveThemeMode(mode);
  evaluate();
}

function bindModeButtons() {
  document.querySelectorAll("[data-theme-mode]").forEach(function (button) {
    button.addEventListener("click", function () {
      setMode(button.getAttribute("data-theme-mode"));
    });
  });
}

function sourceLabel() {
  if (mode === "day" || mode === "night") return "Manual override";
  return sun ? "City solar time" : "Device time";
}

function chipTitle() {
  if (mode === "day" || mode === "night") {
    return "Manual override: the theme stays " + theme + " until you choose Auto.";
  }
  if (sun) return "Auto: following sunrise and sunset in the selected city.";
  return "Auto: following this device's clock until a city is loaded.";
}

function renderIndicator() {
  if (el.themeLabel) {
    el.themeLabel.textContent = (mode === "auto" ? "Auto" : "Manual") +
      " · " + (theme === "night" ? "Night" : "Day");
  }
  if (el.themeSource) el.themeSource.textContent = sourceLabel();
  if (el.themeChip) el.themeChip.setAttribute("title", chipTitle());

  document.querySelectorAll("[data-theme-mode]").forEach(function (button) {
    const active = button.getAttribute("data-theme-mode") === mode;
    button.setAttribute("aria-pressed", active ? "true" : "false");
  });
}

function applyTheme(next) {
  next = next === "night" ? "night" : "day";
  const changed = next !== theme || document.documentElement.getAttribute("data-theme") !== next;
  theme = next;

  document.documentElement.setAttribute("data-theme", next);

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", META_COLOR[next]);

  renderIndicator();

  if (changed) {
    document.dispatchEvent(new CustomEvent("themechange", { detail: { theme: next } }));
  }
}
