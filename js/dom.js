/* One place for DOM references, so each section module stays small. */
export const el = {
  form: document.getElementById("search-form"),
  submit: document.querySelector('#search-form button[type="submit"]'),
  city: document.getElementById("city"),
  locate: document.getElementById("locate"),
  hint: document.getElementById("hint"),

  empty: document.getElementById("state-empty"),
  loading: document.getElementById("state-loading"),
  error: document.getElementById("state-error"),
  errorMsg: document.getElementById("error-msg"),
  retry: document.getElementById("retry"),
  weather: document.getElementById("weather"),

  place: document.getElementById("place"),
  localTime: document.getElementById("local-time"),
  dayPill: document.getElementById("day-pill"),
  dayPillLabel: document.getElementById("day-pill-label"),
  icon: document.getElementById("current-icon"),
  temp: document.getElementById("temp"),
  unitLabel: document.getElementById("unit-label"),
  condition: document.getElementById("condition"),
  feels: document.getElementById("feels"),
  humidity: document.getElementById("humidity"),
  wind: document.getElementById("wind"),
  rain: document.getElementById("rain"),

  hourly: document.getElementById("hourly"),
  daily: document.getElementById("daily"),
  chips: document.getElementById("chips"),
  unitToggle: document.getElementById("unit-toggle"),
  aboutLink: document.getElementById("about-link"),

  intro: document.getElementById("intro"),
  introStatus: document.getElementById("intro-status"),
  introLocate: document.getElementById("intro-locate"),
  introContinue: document.getElementById("intro-continue"),
  introMatch: document.getElementById("intro-match"),
  introMatchLabel: document.getElementById("intro-match-label"),

  stars: document.getElementById("stars"),
  themeChip: document.getElementById("theme-chip"),
  themeLabel: document.getElementById("theme-label"),
  themeSource: document.getElementById("theme-source"),

  mapPlace: document.getElementById("map-place"),
  radarToggle: document.getElementById("radar-toggle"),
  radarToggleLabel: document.getElementById("radar-toggle-label"),
  radarMeta: document.getElementById("radar-meta"),
  map: document.getElementById("map")
};
