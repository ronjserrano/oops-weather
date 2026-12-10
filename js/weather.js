/* Thin wrapper around the two Open-Meteo endpoints we use.
   Both are free, keyless, and CORS-enabled. */
(function () {
  "use strict";

  var GEOCODE_URL = "https://geocoding-api.open-meteo.com/v1/search";
  var FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

  function getJSON(url) {
    return fetch(url, { headers: { Accept: "application/json" } }).then(function (res) {
      if (!res.ok) {
        throw new Error("Request failed with status " + res.status);
      }
      return res.json();
    });
  }

  function searchCity(name) {
    var url = GEOCODE_URL +
      "?name=" + encodeURIComponent(name) +
      "&count=1&language=en&format=json";
    return getJSON(url).then(function (data) {
      return data.results && data.results[0] ? data.results[0] : null;
    });
  }

  function getForecast(lat, lon, unit) {
    var params = new URLSearchParams({
      latitude: String(lat),
      longitude: String(lon),
      current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m",
      hourly: "temperature_2m,weather_code,precipitation_probability,is_day",
      daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
      timezone: "auto",
      forecast_days: "6",
      temperature_unit: unit === "f" ? "fahrenheit" : "celsius",
      wind_speed_unit: unit === "f" ? "mph" : "kmh"
    });
    return getJSON(FORECAST_URL + "?" + params.toString());
  }

  window.WeatherAPI = {
    searchCity: searchCity,
    getForecast: getForecast
  };
})();
