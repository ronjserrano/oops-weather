/* Open-Meteo geocoding and forecast. Both are free, keyless, and CORS-enabled. */
const GEOCODE_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

async function getJSON(url) {
  const response = await fetch(url, { headers: { Accept: "application/json" } });
  if (!response.ok) {
    throw new Error("Request failed with status " + response.status);
  }
  return response.json();
}

export async function searchCity(name) {
  const url = GEOCODE_URL +
    "?name=" + encodeURIComponent(name) +
    "&count=1&language=en&format=json";
  const data = await getJSON(url);
  return data.results && data.results[0] ? data.results[0] : null;
}

export async function getForecast(lat, lon, unit) {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m",
    hourly: "temperature_2m,weather_code,precipitation_probability,is_day",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset",
    timezone: "auto",
    forecast_days: "6",
    temperature_unit: unit === "f" ? "fahrenheit" : "celsius",
    wind_speed_unit: unit === "f" ? "mph" : "kmh"
  });
  return getJSON(FORECAST_URL + "?" + params.toString());
}
