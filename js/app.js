/* Bootstraps the page and keeps the sections in sync. */
import { el } from "./dom.js";
import * as storage from "./storage.js";
import { getForecast } from "./weather.js";
import { initSearch } from "./search.js";
import { initTheme, applyForecastTheme } from "./theme.js";
import { initMap, updateMapPlace } from "./map.js";
import { initIntro } from "./intro.js";
import { makeStars } from "./sky.js";
import { renderCurrent } from "./current.js";
import { renderHourly } from "./hourly.js";
import { renderDaily } from "./daily.js";
import { currentHourIndex, displayName } from "./format.js";

const state = {
  unit: storage.readUnit(),
  place: storage.readPlace(),
  data: null,
  requestId: 0,
  retry: null
};

const PREFETCH_OPTIONS = { map: { fly: true, zoom: 7 } };
const STAY_OPTIONS = { map: { fly: false } };

function setHint(text) {
  el.hint.textContent = text;
}

function showState(name) {
  el.empty.hidden = name !== "empty";
  el.loading.hidden = name !== "loading";
  el.error.hidden = name !== "error";
  el.weather.hidden = name !== "weather";
}

function showError(message, retry) {
  state.retry = retry || null;
  el.errorMsg.textContent = message;
  el.retry.hidden = !retry;
  showState("error");
}

function renderUnitToggle() {
  el.unitToggle.textContent = state.unit === "f" ? "Show °C" : "Show °F";
}

async function load(place, options = {}) {
  const id = ++state.requestId;
  state.place = place;
  storage.savePlace(place);

  showState("loading");
  setHint("Fetching the latest forecast…");
  updateMapPlace(place, options.map || STAY_OPTIONS.map);

  try {
    const data = await getForecast(place.lat, place.lon, state.unit);
    if (id !== state.requestId) return;

    state.data = data;
    applyForecastTheme(data);

    const index = currentHourIndex(data);
    renderCurrent(data, place, state.unit, index);
    renderHourly(data, index);
    renderDaily(data);
    renderUnitToggle();

    showState("weather");
    setHint("Times are local to the city shown. Auto follows its daylight; Day or Night pins the theme.");
    document.title = displayName(place) + " — Oops! Weather";
  } catch (error) {
    if (id !== state.requestId) return;
    showError("We couldn’t load the forecast. Check your connection and try again.", function () {
      load(place, options);
    });
  }
}

let appStarted = false;

function startApp(placeOverride) {
  if (appStarted) return;
  appStarted = true;

  initMap({
    onPick: function (coords) {
      load({
        name: "Pinned location",
        lat: coords.lat,
        lon: coords.lon
      }, STAY_OPTIONS);
    }
  });

  const place = placeOverride || state.place;
  if (place) {
    load(place, PREFETCH_OPTIONS);
  } else {
    updateMapPlace(null);
    showState("empty");
  }
}

function handleIntroContinue(place) {
  if (!appStarted) {
    startApp(place);
    return;
  }
  if (place) load(place, PREFETCH_OPTIONS);
  /* The app was hidden behind the intro, so let Leaflet re-measure. */
  window.dispatchEvent(new Event("resize"));
}

function init() {
  storage.cleanupLegacy();
  makeStars(el.stars);
  initTheme();

  initSearch({
    onPlace: function (place) {
      load(place, PREFETCH_OPTIONS);
    },
    onHint: setHint,
    onError: showError
  });

  el.retry.addEventListener("click", function () {
    if (state.retry) state.retry();
  });

  el.unitToggle.addEventListener("click", function () {
    state.unit = state.unit === "f" ? "c" : "f";
    storage.saveUnit(state.unit);
    renderUnitToggle();
    if (state.place) load(state.place, STAY_OPTIONS);
  });

  document.addEventListener("daylightchange", function (event) {
    if (!el.dayPill || !el.dayPillLabel) return;
    if (typeof event.detail.isDay !== "boolean") return;
    el.dayPill.dataset.day = event.detail.isDay ? "day" : "night";
    el.dayPillLabel.textContent = event.detail.isDay ? "Day" : "Night";
  });

  renderUnitToggle();

  const introOpen = document.documentElement.getAttribute("data-intro") === "plain";
  initIntro({ unit: state.unit, onContinue: handleIntroContinue });
  if (!introOpen) startApp();
}

init();
