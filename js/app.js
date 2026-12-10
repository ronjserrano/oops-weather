/* App: theme, search, geolocation, and rendering. */
(function () {
  "use strict";

  var KEY = {
    place: "weather.place",
    unit: "weather.unit",
    theme: "weather.theme"
  };

  var el = {
    themeToggle: document.getElementById("theme-toggle"),
    form: document.getElementById("search-form"),
    submit: document.querySelector('#search-form button[type="submit"]'),
    city: document.getElementById("city"),
    locate: document.getElementById("locate"),
    hint: document.getElementById("hint"),
    empty: document.getElementById("state-empty"),
    loading: document.getElementById("state-loading"),
    error: document.getElementById("state-error"),
    weather: document.getElementById("weather"),
    errorMsg: document.getElementById("error-msg"),
    retry: document.getElementById("retry"),
    place: document.getElementById("place"),
    localTime: document.getElementById("local-time"),
    dayPill: document.getElementById("day-pill"),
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
    stars: document.getElementById("stars")
  };

  var state = {
    unit: read(KEY.unit) === "f" ? "f" : "c",
    themeChoice: read(KEY.theme),
    place: readJSON(KEY.place),
    data: null,
    requestId: 0,
    retry: null
  };

  /* ---------- Storage helpers ---------- */

  function read(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }

  function write(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* ignore */ }
  }

  function readJSON(key) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function writeJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ignore */ }
  }

  /* ---------- Theme ---------- */

  function currentTheme() {
    return document.documentElement.getAttribute("data-theme") === "night" ? "night" : "day";
  }

  function setTheme(theme, remember) {
    var night = theme === "night";
    document.documentElement.setAttribute("data-theme", night ? "night" : "day");
    el.themeToggle.setAttribute("aria-pressed", night ? "true" : "false");
    el.themeToggle.setAttribute("aria-label", night ? "Switch to day theme" : "Switch to night theme");
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", night ? "#050a17" : "#bfe4ff");
    if (remember) {
      state.themeChoice = night ? "night" : "day";
      write(KEY.theme, state.themeChoice);
    }
  }

  el.themeToggle.addEventListener("click", function () {
    setTheme(currentTheme() === "day" ? "night" : "day", true);
  });

  /* ---------- Starfield ---------- */

  function makeStars() {
    var NS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 1000 700");
    svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
    svg.setAttribute("focusable", "false");

    var i, c;
    for (i = 0; i < 170; i++) {
      c = document.createElementNS(NS, "circle");
      c.setAttribute("cx", (Math.random() * 1000).toFixed(1));
      c.setAttribute("cy", (Math.random() * 700).toFixed(1));
      c.setAttribute("r", (Math.random() * 1.2 + 0.25).toFixed(2));
      c.setAttribute("fill", "#ffffff");
      c.setAttribute("opacity", (0.25 + Math.random() * 0.65).toFixed(2));
      svg.appendChild(c);
    }

    for (i = 0; i < 10; i++) {
      c = document.createElementNS(NS, "circle");
      c.setAttribute("cx", (Math.random() * 1000).toFixed(1));
      c.setAttribute("cy", (Math.random() * 700).toFixed(1));
      c.setAttribute("r", (1.5 + Math.random()).toFixed(2));
      c.setAttribute("fill", "#d7e4ff");
      c.setAttribute("opacity", "0.95");
      svg.appendChild(c);
    }

    el.stars.appendChild(svg);
  }

  /* ---------- UI state ---------- */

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

  el.retry.addEventListener("click", function () {
    if (state.retry) state.retry();
  });

  /* ---------- Loading a place ---------- */

  function load(place) {
    var id = ++state.requestId;
    state.place = place;
    writeJSON(KEY.place, place);
    showState("loading");
    setHint("Fetching the latest forecast…");

    WeatherAPI.getForecast(place.lat, place.lon, state.unit).then(function (data) {
      if (id !== state.requestId) return;
      state.data = data;

      if (state.themeChoice !== "day" && state.themeChoice !== "night") {
        setTheme(data.current.is_day ? "day" : "night", false);
      }

      render(data, place);
      showState("weather");
      setHint("Times are local to the city shown.");
      document.title = displayName(place) + " — Weather";
    }).catch(function () {
      if (id !== state.requestId) return;
      showError("We couldn’t load the forecast. Check your connection and try again.", function () {
        load(place);
      });
    });
  }

  /* ---------- Search ---------- */

  el.form.addEventListener("submit", function (event) {
    event.preventDefault();
    var query = el.city.value.trim();
    if (query.length < 2) {
      setHint("Type at least two letters of a city name.");
      el.city.focus();
      return;
    }

    el.submit.disabled = true;
    setHint("Searching for “" + query + "”…");

    WeatherAPI.searchCity(query).then(function (result) {
      if (!result) {
        setHint("No match found. Try another city name.");
        showError("We couldn’t find that city. Try another spelling?");
        return;
      }
      load({
        name: result.name,
        admin1: result.admin1 || "",
        country: result.country || "",
        lat: result.latitude,
        lon: result.longitude
      });
    }).catch(function () {
      showError("Couldn’t reach the city search. Check your connection and try again.", function () {
        el.form.requestSubmit();
      });
    }).then(function () {
      el.submit.disabled = false;
    });
  });

  el.chips.addEventListener("click", function (event) {
    var chip = event.target.closest(".chip");
    if (!chip) return;
    el.city.value = chip.getAttribute("data-city") || "";
    el.form.requestSubmit();
  });

  /* ---------- Geolocation ---------- */

  el.locate.addEventListener("click", function () {
    if (!navigator.geolocation) {
      setHint("This browser doesn’t support location. Search a city instead.");
      return;
    }

    el.locate.disabled = true;
    setHint("Getting your location…");

    navigator.geolocation.getCurrentPosition(function (position) {
      el.locate.disabled = false;
      load({
        name: "Your location",
        lat: Math.round(position.coords.latitude * 10000) / 10000,
        lon: Math.round(position.coords.longitude * 10000) / 10000
      });
    }, function (error) {
      el.locate.disabled = false;
      setHint(error && error.code === 1
        ? "Location was blocked. You can still search for a city."
        : "Couldn’t get your location. Search for a city instead.");
    }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
  });

  /* ---------- Unit toggle ---------- */

  function renderUnitToggle() {
    el.unitToggle.textContent = state.unit === "f" ? "Show °C" : "Show °F";
  }

  el.unitToggle.addEventListener("click", function () {
    state.unit = state.unit === "f" ? "c" : "f";
    write(KEY.unit, state.unit);
    renderUnitToggle();
    if (state.place) load(state.place);
  });

  /* ---------- Rendering ---------- */

  function displayName(place) {
    if (!place) return "—";
    if (place.name === "Your location") return "Your location";
    var parts = [place.name];
    if (place.admin1 && place.admin1 !== place.name) parts.push(place.admin1);
    if (place.country) parts.push(place.country);
    return parts.join(", ");
  }

  function parseLocal(iso) {
    var dateTime = iso.split("T");
    var date = dateTime[0].split("-");
    var time = (dateTime[1] || "00:00").split(":");
    return {
      year: Number(date[0]),
      month: Number(date[1]),
      day: Number(date[2]),
      hour: Number(time[0]),
      minute: Number(time[1])
    };
  }

  function timeLabel(iso) {
    var p = parseLocal(iso);
    var hour = p.hour % 12 || 12;
    var suffix = p.hour >= 12 ? "PM" : "AM";
    return hour + ":" + String(p.minute).padStart(2, "0") + " " + suffix;
  }

  function hourLabel(iso) {
    var p = parseLocal(iso);
    var hour = p.hour % 12 || 12;
    return hour + (p.hour >= 12 ? " PM" : " AM");
  }

  function dateLabel(iso) {
    var p = parseLocal(iso);
    var date = new Date(p.year, p.month - 1, p.day, 12);
    return date.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
  }

  function weekdayLabel(iso) {
    var p = parseLocal(iso);
    var date = new Date(p.year, p.month - 1, p.day, 12);
    return date.toLocaleDateString(undefined, { weekday: "short" });
  }

  function currentHourIndex(data) {
    var key = data.current.time.slice(0, 13);
    for (var i = 0; i < data.hourly.time.length; i++) {
      if (data.hourly.time[i].slice(0, 13) === key) return i;
    }
    return 0;
  }

  function render(data, place) {
    var current = data.current;
    var index = currentHourIndex(data);

    el.place.textContent = displayName(place);
    el.localTime.textContent = dateLabel(current.time) + " · " + timeLabel(current.time);
    el.dayPill.textContent = current.is_day ? "Day" : "Night";
    el.icon.innerHTML = iconFor(current.weather_code, Boolean(current.is_day));
    el.temp.textContent = Math.round(current.temperature_2m);
    el.unitLabel.textContent = state.unit === "f" ? "°F" : "°C";
    el.condition.textContent = conditionFor(current.weather_code);
    el.feels.textContent = Math.round(current.apparent_temperature) + "°";
    el.humidity.textContent = Math.round(current.relative_humidity_2m) + "%";
    el.wind.textContent = Math.round(current.wind_speed_10m) + (state.unit === "f" ? " mph" : " km/h");

    var rainNow = data.hourly.precipitation_probability[index];
    if (rainNow === null || rainNow === undefined) {
      rainNow = data.daily.precipitation_probability_max[0];
    }
    el.rain.textContent = rainNow === null || rainNow === undefined ? "—" : Math.round(rainNow) + "%";

    renderHourly(data, index);
    renderDaily(data);
    renderUnitToggle();
  }

  function renderHourly(data, index) {
    el.hourly.innerHTML = "";
    var end = Math.min(index + 12, data.hourly.time.length);
    for (var i = index; i < end; i++) {
      var item = document.createElement("div");
      item.className = "hour" + (i === index ? " hour--now" : "");

      var time = document.createElement("p");
      time.className = "hour-time";
      time.textContent = i === index ? "Now" : hourLabel(data.hourly.time[i]);

      var icon = document.createElement("div");
      icon.className = "hour-icon";
      var isDay = data.hourly.is_day ? Boolean(data.hourly.is_day[i]) : Boolean(data.current.is_day);
      icon.innerHTML = iconFor(data.hourly.weather_code[i], isDay);

      var temp = document.createElement("div");
      temp.className = "hour-temp";
      temp.textContent = Math.round(data.hourly.temperature_2m[i]) + "°";

      var rain = document.createElement("div");
      rain.className = "hour-rain";
      var chance = data.hourly.precipitation_probability[i];
      rain.textContent = chance !== null && chance !== undefined && chance >= 5
        ? Math.round(chance) + "%"
        : "";

      item.appendChild(time);
      item.appendChild(icon);
      item.appendChild(temp);
      item.appendChild(rain);
      el.hourly.appendChild(item);
    }
  }

  function renderDaily(data) {
    el.daily.innerHTML = "";
    for (var i = 0; i < data.daily.time.length; i++) {
      var row = document.createElement("div");
      row.className = "day-row";

      var name = document.createElement("span");
      name.className = "day-name";
      name.textContent = i === 0 ? "Today" : weekdayLabel(data.daily.time[i]);

      var icon = document.createElement("span");
      icon.className = "day-icon";
      icon.innerHTML = iconFor(data.daily.weather_code[i], true);

      var cond = document.createElement("span");
      cond.className = "day-cond";
      cond.textContent = conditionFor(data.daily.weather_code[i]);

      var rain = document.createElement("span");
      rain.className = "day-rain";
      var chance = data.daily.precipitation_probability_max[i];
      rain.textContent = chance === null || chance === undefined
        ? "—"
        : Math.round(chance) + "%";

      var temps = document.createElement("span");
      temps.className = "day-temps";
      var high = document.createElement("b");
      high.textContent = Math.round(data.daily.temperature_2m_max[i]) + "°";
      var low = document.createElement("span");
      low.textContent = Math.round(data.daily.temperature_2m_min[i]) + "°";
      temps.appendChild(high);
      temps.appendChild(low);

      row.appendChild(name);
      row.appendChild(icon);
      row.appendChild(cond);
      row.appendChild(rain);
      row.appendChild(temps);
      el.daily.appendChild(row);
    }
  }

  /* ---------- Weather codes and icons ---------- */

  var LABELS = {
    0: "Clear sky", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
    45: "Fog", 48: "Freezing fog",
    51: "Light drizzle", 53: "Drizzle", 55: "Heavy drizzle",
    56: "Freezing drizzle", 57: "Heavy freezing drizzle",
    61: "Light rain", 63: "Rain", 65: "Heavy rain",
    66: "Freezing rain", 67: "Heavy freezing rain",
    71: "Light snow", 73: "Snow", 75: "Heavy snow", 77: "Snow grains",
    80: "Light showers", 81: "Showers", 82: "Heavy showers",
    85: "Snow showers", 86: "Heavy snow showers",
    95: "Thunderstorm", 96: "Thunderstorm with hail", 99: "Thunderstorm with heavy hail"
  };

  function conditionFor(code) {
    return LABELS[code] || "Unknown conditions";
  }

  function groupFor(code) {
    if (code === 0 || code === 1) return "clear";
    if (code === 2) return "partly";
    if (code === 3) return "cloud";
    if (code === 45 || code === 48) return "fog";
    if (code >= 51 && code <= 57) return "drizzle";
    if (code >= 61 && code <= 67) return "rain";
    if (code >= 71 && code <= 77) return "snow";
    if (code >= 80 && code <= 82) return "showers";
    if (code === 85 || code === 86) return "snow";
    if (code >= 95) return "storm";
    return "clear";
  }

  var SUN = '<circle cx="32" cy="32" r="11" fill="var(--sun)"/>' +
    '<g stroke="var(--sun)" stroke-width="3" stroke-linecap="round">' +
    '<line x1="32" y1="8" x2="32" y2="15"/><line x1="32" y1="49" x2="32" y2="56"/>' +
    '<line x1="8" y1="32" x2="15" y2="32"/><line x1="49" y1="32" x2="56" y2="32"/>' +
    '<line x1="15" y1="15" x2="20" y2="20"/><line x1="44" y1="44" x2="49" y2="49"/>' +
    '<line x1="49" y1="15" x2="44" y2="20"/><line x1="20" y1="44" x2="15" y2="49"/>' +
    '</g>';

  var SUN_SMALL = '<circle cx="24" cy="23" r="8" fill="var(--sun)"/>' +
    '<g stroke="var(--sun)" stroke-width="2.4" stroke-linecap="round">' +
    '<line x1="24" y1="9" x2="24" y2="13"/><line x1="24" y1="33" x2="24" y2="37"/>' +
    '<line x1="10" y1="23" x2="14" y2="23"/><line x1="34" y1="23" x2="38" y2="23"/>' +
    '<line x1="14" y1="13" x2="17" y2="16"/><line x1="31" y1="30" x2="34" y2="33"/>' +
    '</g>';

  var MOON = '<path d="M41 9a23 23 0 1 0 13.5 34.5A25 25 0 0 1 41 9Z" fill="var(--moon)"/>';

  var MOON_SMALL = '<path d="M31 12a12.5 12.5 0 1 0 8.5 21.5A13 13 0 0 1 31 12Z" fill="var(--moon)"/>';

  var CLOUD = '<path d="M19 46h27a9 9 0 0 0 .8-18 14 14 0 0 0-26.4-2.6A9.6 9.6 0 0 0 19 46Z" fill="var(--cloud)"/>';

  var PARTLY_DAY = SUN_SMALL + '<path d="M22 50h23a8 8 0 0 0 .7-16 12.5 12.5 0 0 0-23.6-2.3A8.6 8.6 0 0 0 22 50Z" fill="var(--cloud)"/>';

  var PARTLY_NIGHT = MOON_SMALL + '<path d="M22 50h23a8 8 0 0 0 .7-16 12.5 12.5 0 0 0-23.6-2.3A8.6 8.6 0 0 0 22 50Z" fill="var(--cloud)"/>';

  var FOG = CLOUD +
    '<g stroke="var(--muted)" stroke-width="2.6" stroke-linecap="round" opacity=".75">' +
    '<line x1="18" y1="52" x2="46" y2="52"/><line x1="23" y1="57" x2="41" y2="57"/>' +
    '</g>';

  var DRIZZLE = CLOUD +
    '<g stroke="var(--rain)" stroke-width="2.6" stroke-linecap="round">' +
    '<line x1="25" y1="50" x2="23" y2="55"/><line x1="33" y1="50" x2="31" y2="55"/>' +
    '<line x1="41" y1="50" x2="39" y2="55"/>' +
    '</g>';

  var RAIN = CLOUD +
    '<g stroke="var(--rain)" stroke-width="3" stroke-linecap="round">' +
    '<line x1="24" y1="50" x2="21" y2="58"/><line x1="33" y1="50" x2="30" y2="58"/>' +
    '<line x1="42" y1="50" x2="39" y2="58"/>' +
    '</g>';

  var SNOW = CLOUD +
    '<g fill="var(--rain)">' +
    '<circle cx="24" cy="53" r="2.1"/><circle cx="33" cy="56" r="2.1"/>' +
    '<circle cx="42" cy="53" r="2.1"/>' +
    '</g>';

  var BOLT = CLOUD + '<path d="M34 44 27 57h6l-3.5 8.5L41 51h-6.5l4-7Z" fill="var(--sun)"/>';

  function wrap(inner) {
    return '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">' + inner + '</svg>';
  }

  function iconFor(code, isDay) {
    switch (groupFor(code)) {
      case "partly": return wrap(isDay ? PARTLY_DAY : PARTLY_NIGHT);
      case "cloud": return wrap(CLOUD);
      case "fog": return wrap(FOG);
      case "drizzle": return wrap(DRIZZLE);
      case "rain":
      case "showers": return wrap(RAIN);
      case "snow": return wrap(SNOW);
      case "storm": return wrap(BOLT);
      default: return wrap(isDay ? SUN : MOON);
    }
  }

  /* ---------- Init ---------- */

  function init() {
    makeStars();
    setTheme(currentTheme(), false);
    renderUnitToggle();

    if (state.place && typeof state.place.lat === "number" && typeof state.place.lon === "number") {
      load(state.place);
    } else {
      showState("empty");
    }
  }

  init();
})();
