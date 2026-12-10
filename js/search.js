/* Search box, suggestion chips, and the "use my location" button. */
import { el } from "./dom.js";
import { searchCity } from "./weather.js";

export function initSearch({ onPlace, onHint, onError }) {
  async function submitQuery() {
    const query = el.city.value.trim();

    if (query.length < 2) {
      onHint("Type at least two letters of a city name.");
      el.city.focus();
      return;
    }

    el.submit.disabled = true;
    onHint("Searching for “" + query + "”…");

    try {
      const result = await searchCity(query);
      if (!result) {
        onHint("No match found. Try another city name.");
        onError("We couldn’t find that city. Try another spelling?");
        return;
      }

      onPlace({
        name: result.name,
        admin1: result.admin1 || "",
        country: result.country || "",
        lat: result.latitude,
        lon: result.longitude
      });
    } catch (error) {
      onError("Couldn’t reach the city search. Check your connection and try again.", function () {
        el.form.requestSubmit();
      });
    } finally {
      el.submit.disabled = false;
    }
  }

  el.form.addEventListener("submit", function (event) {
    event.preventDefault();
    submitQuery();
  });

  if (el.chips) {
    el.chips.addEventListener("click", function (event) {
      const chip = event.target.closest ? event.target.closest(".chip") : null;
      if (!chip) return;
      el.city.value = chip.getAttribute("data-city") || "";
      el.form.requestSubmit();
    });
  }

  el.locate.addEventListener("click", function () {
    if (!navigator.geolocation) {
      onHint("This browser doesn’t support location. Search a city instead.");
      return;
    }

    el.locate.disabled = true;
    onHint("Getting your location…");

    navigator.geolocation.getCurrentPosition(function (position) {
      el.locate.disabled = false;
      onPlace({
        name: "Your location",
        lat: Math.round(position.coords.latitude * 10000) / 10000,
        lon: Math.round(position.coords.longitude * 10000) / 10000
      });
    }, function (error) {
      el.locate.disabled = false;
      onHint(error && error.code === 1
        ? "Location was blocked. You can still search for a city."
        : "Couldn’t get your location. Search for a city instead.");
    }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
  });
}
