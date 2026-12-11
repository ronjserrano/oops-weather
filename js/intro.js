/* First-visit intro gate: explains the site, optionally matches the sky to
   the visitor's location, then hands off to the weather app.
   Location is never requested until the visitor presses the button. */
import { el } from "./dom.js";
import { getForecast } from "./weather.js";
import { applyForecastTheme, currentTheme } from "./theme.js";
import { markIntroSeen } from "./storage.js";

let pendingPlace = null;
let busy = false;
let closed = false;
let onContinue = null;

function setStatus(text) {
  if (el.introStatus) el.introStatus.textContent = text;
}

function locationError(error) {
  const code = error && error.code;
  if (code === 1) return "Location was blocked. You can continue and search for a city.";
  if (code === 3) return "Location took too long. You can continue and search for a city.";
  return "Couldn’t get your location right now. You can continue and search for a city.";
}

function markMatched() {
  const theme = currentTheme();
  document.documentElement.setAttribute("data-intro", "matched");
  if (el.introMatch) el.introMatch.hidden = false;
  if (el.introMatchLabel) {
    el.introMatchLabel.textContent = "Your location · " + (theme === "night" ? "Night" : "Day");
  }
}

function finish() {
  if (closed) return;
  closed = true;
  markIntroSeen();
  document.documentElement.setAttribute("data-intro", "done");
  el.intro.hidden = true;
  if (onContinue) onContinue(pendingPlace);
  if (el.city) el.city.focus({ preventScroll: true });
}

export function initIntro(options = {}) {
  if (!el.intro || !el.introLocate || !el.introContinue) return;

  onContinue = options.onContinue || null;
  const unit = options.unit || "c";

  el.introLocate.addEventListener("click", function () {
    if (busy || closed) return;

    if (!navigator.geolocation) {
      setStatus("This browser can’t share location. You can continue and search a city.");
      return;
    }

    busy = true;
    el.introLocate.disabled = true;
    setStatus("Getting your location…");

    navigator.geolocation.getCurrentPosition(function (position) {
      if (closed) return;

      const lat = Math.round(position.coords.latitude * 10000) / 10000;
      const lon = Math.round(position.coords.longitude * 10000) / 10000;
      pendingPlace = { name: "Your location", lat: lat, lon: lon };

      setStatus("Matching the sky to your location…");

      getForecast(lat, lon, unit).then(function (data) {
        if (closed) return;
        applyForecastTheme(data);
        markMatched();
        setStatus("Sky matched to your location. Continue when you’re ready.");
      }).catch(function () {
        if (closed) return;
        setStatus("Got your location, but couldn’t load its weather. You can continue and try again.");
      }).finally(function () {
        busy = false;
        el.introLocate.disabled = false;
      });
    }, function (error) {
      if (closed) return;
      busy = false;
      el.introLocate.disabled = false;
      setStatus(locationError(error));
    }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
  });

  el.introContinue.addEventListener("click", finish);

  document.addEventListener("themechange", function (event) {
    if (!pendingPlace || !el.introMatch || el.introMatch.hidden) return;
    if (el.introMatchLabel) {
      el.introMatchLabel.textContent = "Your location · " +
        (event.detail.theme === "night" ? "Night" : "Day");
    }
  });

  el.intro.focus({ preventScroll: true });
}
