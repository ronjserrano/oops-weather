/* Leaflet map, Esri base tiles, RainViewer radar, and click-to-forecast. */
import { el } from "./dom.js";
import { displayName } from "./format.js";

const RADAR_API = "https://api.rainviewer.com/public/weather-maps.json";
const BASE_TILES = {
  day: {
    base: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}",
    labels: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}"
  },
  night: {
    base: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
    labels: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}"
  }
};
const BASE_ATTRIBUTION =
  'Tiles &copy; <a href="https://www.esri.com/" target="_blank" rel="noopener">Esri</a> — ' +
  'Esri, HERE, Garmin, &copy; OpenStreetMap contributors';
const RADAR_ATTRIBUTION =
  'Radar &copy; <a href="https://www.rainviewer.com/" target="_blank" rel="noopener">RainViewer</a>';

const radar = {
  host: "",
  frames: [],
  index: 0,
  playing: false,
  ready: false,
  timer: null,
  layer: null
};

let map = null;
let baseLayers = [];
let marker = null;
let onPick = null;
let resizeFrame = 0;

export function initMap(options = {}) {
  onPick = options.onPick || null;

  if (!window.L || !el.map) {
    if (el.map) {
      el.map.innerHTML = '<p class="map-fallback">The map couldn’t load. The forecast still works.</p>';
    }
    if (el.radarMeta) el.radarMeta.textContent = "Radar unavailable";
    return;
  }

  const theme = document.documentElement.getAttribute("data-theme") === "night" ? "night" : "day";

  map = L.map(el.map, {
    center: [22, 8],
    zoom: 2,
    minZoom: 2,
    maxZoom: 18,
    zoomControl: false,
    worldCopyJump: true
  });

  L.control.zoom({ position: "topright" }).addTo(map);
  map.attributionControl.setPrefix(false);

  map.createPane("radarPane");
  const radarPane = map.getPane("radarPane");
  radarPane.style.zIndex = 350;
  radarPane.style.pointerEvents = "none";

  // Keep city labels readable above the radar.
  map.createPane("labelPane");
  const labelPane = map.getPane("labelPane");
  labelPane.style.zIndex = 400;
  labelPane.style.pointerEvents = "none";

  setBase(theme);
  requestAnimationFrame(function () { map.invalidateSize(); });

  map.on("click", function (event) {
    if (!onPick) return;
    onPick({
      lat: Math.round(event.latlng.lat * 10000) / 10000,
      lon: Math.round(event.latlng.lng * 10000) / 10000
    });
  });

  document.addEventListener("themechange", function (event) {
    setBase(event.detail && event.detail.theme ? event.detail.theme : "day");
  });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) pauseRadar();
  });

  window.addEventListener("resize", function () {
    if (!map) return;
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(function () { map.invalidateSize(); });
  });

  if ("ResizeObserver" in window) {
    new ResizeObserver(function () {
      if (!map) return;
      cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(function () { map.invalidateSize(); });
    }).observe(el.map);
  }

  if (el.radarToggle) {
    el.radarToggle.addEventListener("click", function () {
      if (radar.playing) pauseRadar();
      else playRadar();
    });
  }

  loadRadar();
}

function setBase(theme) {
  if (!map) return;

  theme = theme === "night" ? "night" : "day";

  baseLayers.forEach(function (layer) { map.removeLayer(layer); });

  const style = BASE_TILES[theme];
  const base = L.tileLayer(style.base, {
    attribution: BASE_ATTRIBUTION,
    maxZoom: 19,
    detectRetina: false
  }).addTo(map);

  const labels = L.tileLayer(style.labels, {
    pane: "labelPane",
    maxZoom: 19,
    detectRetina: false
  }).addTo(map);

  base.bringToBack();
  labels.bringToFront();
  baseLayers = [base, labels];
}

export function refreshMap() {
  if (!map) return;
  cancelAnimationFrame(resizeFrame);
  resizeFrame = requestAnimationFrame(function () { map.invalidateSize(); });
}

export function updateMapPlace(place, options = {}) {
  if (!place) {
    if (el.mapPlace) el.mapPlace.textContent = "Search a city to begin";
    return;
  }

  const label = displayName(place);
  if (el.mapPlace) el.mapPlace.textContent = label;
  if (!map) return;

  const latlng = [place.lat, place.lon];

  if (!marker) {
    marker = L.marker(latlng, {
      icon: L.divIcon({
        className: "map-pin-wrap",
        html: '<span class="map-pin"></span>',
        iconSize: [18, 18],
        iconAnchor: [9, 9]
      }),
      keyboard: false,
      title: label
    }).addTo(map);
  } else {
    marker.setLatLng(latlng);
  }

  marker.bindTooltip(label, {
    className: "map-tooltip",
    direction: "top",
    offset: [0, -14],
    opacity: 1
  });

  if (options.fly === false) {
    map.panTo(latlng, { animate: true, duration: 0.45 });
  } else {
    /* A map first shown while hidden has no size; invalidating first keeps
       Leaflet from projecting the fly-to target to NaN. */
    if (map.getSize().x === 0) map.invalidateSize();
    map.flyTo(latlng, options.zoom || Math.max(map.getZoom() || 0, 7), {
      duration: 1,
      easeLinearity: 0.25
    });
  }
}

async function loadRadar() {
  if (!map || !el.radarToggle || !el.radarMeta) return;

  try {
    const response = await fetch(RADAR_API, { cache: "no-store" });
    if (!response.ok) throw new Error("Radar request failed");

    const data = await response.json();
    const past = data && data.radar && data.radar.past;

    if (!data || !data.host || !Array.isArray(past) || past.length === 0) {
      throw new Error("No radar frames");
    }

    radar.host = data.host;
    radar.frames = past.slice(-12);
    radar.ready = true;
    radar.index = radar.frames.length - 1;

    showFrame(radar.index);
    el.radarToggle.disabled = false;
    updateRadarUi();
  } catch (error) {
    radar.ready = false;
    if (el.radarToggle) el.radarToggle.disabled = true;
    if (el.radarMeta) el.radarMeta.textContent = "Radar unavailable right now";
  }
}

function showFrame(index) {
  if (!map || !radar.frames[index]) return;

  const frame = radar.frames[index];
  const url = radar.host + frame.path + "/256/{z}/{x}/{y}/2/1_1.png";

  if (!radar.layer) {
    radar.layer = L.tileLayer(url, {
      pane: "radarPane",
      opacity: 0.62,
      tileSize: 256,
      maxNativeZoom: 7,
      maxZoom: 18,
      attribution: RADAR_ATTRIBUTION
    }).addTo(map);
  } else {
    radar.layer.setUrl(url);
  }

  radar.index = index;
  updateRadarUi();
}

function playRadar() {
  if (!radar.ready || radar.playing || radar.frames.length === 0) return;

  radar.playing = true;

  // Start from the oldest frame after reaching the latest one.
  if (radar.index >= radar.frames.length - 1) {
    showFrame(0);
  }

  updateRadarUi();
  radar.timer = window.setInterval(function () {
    showFrame((radar.index + 1) % radar.frames.length);
  }, 550);
}

function pauseRadar() {
  radar.playing = false;
  if (radar.timer) {
    clearInterval(radar.timer);
    radar.timer = null;
  }
  updateRadarUi();
}

function updateRadarUi() {
  if (!radar.ready || !el.radarToggle || !el.radarMeta) return;

  el.radarToggle.classList.toggle("is-playing", radar.playing);
  el.radarToggle.setAttribute("aria-pressed", radar.playing ? "true" : "false");

  if (el.radarToggleLabel) {
    el.radarToggleLabel.textContent = radar.playing ? "Pause radar" : "Play radar";
  }

  el.radarMeta.textContent = radar.playing
    ? "Last 2 hrs · playing"
    : "Last 2 hrs · paused";
}
