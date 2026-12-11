/* Intro gate: explains the site, optionally matches the sky to the visitor's
   location, then hands off to the weather app. It opens on a first visit and
   can be reopened from the footer "About this site" button.
   Location is never requested until the visitor presses the button. */
import { el } from "./dom.js";
import { getForecast } from "./weather.js";
import { applyForecastTheme, currentTheme } from "./theme.js";
import { markIntroSeen } from "./storage.js";

const DEFAULT_STATUS = "Location is optional — you can continue and search any city.";

let pendingPlace = null;
let busy = false;
let session = 0;
let onContinue = null;
let unit = "c";
let bound = false;

function isOpen() {
  const mode = document.documentElement.getAttribute("data-intro");
  return mode === "plain" || mode === "matched";
}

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

function resetIntro() {
  pendingPlace = null;
  busy = false;
  if (el.introLocate) el.introLocate.disabled = false;
  if (el.introMatch) el.introMatch.hidden = true;
  const about = el.intro ? el.intro.querySelector(".intro__about") : null;
  if (about) about.open = false;
  if (el.intro) el.intro.scrollTop = 0;
  setStatus(DEFAULT_STATUS);
}

function openIntro() {
  if (!el.intro || isOpen()) return;
  session += 1;
  resetIntro();
  el.intro.hidden = false;
  document.documentElement.setAttribute("data-intro", "plain");
  el.intro.focus({ preventScroll: true });
}

function finish() {
  if (!isOpen()) return;
  session += 1;
  const place = pendingPlace;
  pendingPlace = null;
  busy = false;
  markIntroSeen();
  document.documentElement.setAttribute("data-intro", "done");
  el.intro.hidden = true;
  if (el.city) el.city.focus({ preventScroll: true });

  /* Let the app get its layout back before loading or flying the map. */
  window.requestAnimationFrame(function () {
    window.requestAnimationFrame(function () {
      if (isOpen()) return;
      if (onContinue) onContinue(place);
    });
  });
}

export function initIntro(options = {}) {
  if (!el.intro || !el.introLocate || !el.introContinue) return;

  onContinue = options.onContinue || null;
  unit = options.unit || "c";

  if (bound) {
    if (isOpen()) el.intro.focus({ preventScroll: true });
    return;
  }
  bound = true;

  el.introLocate.addEventListener("click", function () {
    if (busy || !isOpen()) return;

    if (!navigator.geolocation) {
      setStatus("This browser can’t share location. You can continue and search a city.");
      return;
    }

    const token = session;
    busy = true;
    el.introLocate.disabled = true;
    setStatus("Getting your location…");

    navigator.geolocation.getCurrentPosition(function (position) {
      if (token !== session || !isOpen()) return;

      const lat = Math.round(position.coords.latitude * 10000) / 10000;
      const lon = Math.round(position.coords.longitude * 10000) / 10000;
      pendingPlace = { name: "Your location", lat: lat, lon: lon };

      setStatus("Matching the sky to your location…");

      getForecast(lat, lon, unit).then(function (data) {
        if (token !== session || !isOpen()) return;
        applyForecastTheme(data);
        markMatched();
        setStatus("Sky matched to your location. Continue when you’re ready.");
      }).catch(function () {
        if (token !== session || !isOpen()) return;
        setStatus("Got your location, but couldn’t load its weather. You can continue and try again.");
      }).finally(function () {
        if (token !== session) return;
        busy = false;
        el.introLocate.disabled = false;
      });
    }, function (error) {
      if (token !== session || !isOpen()) return;
      busy = false;
      el.introLocate.disabled = false;
      setStatus(locationError(error));
    }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
  });

  el.introContinue.addEventListener("click", finish);

  if (el.aboutLink) {
    el.aboutLink.addEventListener("click", openIntro);
  }

  document.addEventListener("themechange", function (event) {
    if (!isOpen() || !pendingPlace || !el.introMatch || el.introMatch.hidden) return;
    if (el.introMatchLabel) {
      el.introMatchLabel.textContent = "Your location · " +
        (event.detail.theme === "night" ? "Night" : "Day");
    }
  });

  if (isOpen()) el.intro.focus({ preventScroll: true });
}
