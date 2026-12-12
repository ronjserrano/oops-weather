/* Current conditions card. */
import { el } from "./dom.js";
import { iconFor, conditionFor } from "./icons.js";
import { displayName, dateLabel, timeLabel, tempUnit, windUnit } from "./format.js";

export function renderCurrent(data, place, unit, index) {
  const current = data.current;

  el.place.textContent = displayName(place);
  el.localTime.textContent = dateLabel(current.time) + " · " + timeLabel(current.time);
  el.dayPillLabel.textContent = current.is_day ? "Day" : "Night";
  if (el.dayPill) el.dayPill.dataset.day = current.is_day ? "day" : "night";

  el.icon.innerHTML = iconFor(current.weather_code, Boolean(current.is_day));
  el.temp.textContent = Math.round(current.temperature_2m);
  el.unitLabel.textContent = tempUnit(unit);
  el.condition.textContent = conditionFor(current.weather_code);
  el.feels.textContent = Math.round(current.apparent_temperature) + "°";
  el.humidity.textContent = Math.round(current.relative_humidity_2m) + "%";
  el.wind.textContent = Math.round(current.wind_speed_10m) + " " + windUnit(unit);

  let rainNow = data.hourly.precipitation_probability?.[index];
  if (rainNow === null || rainNow === undefined) {
    rainNow = data.daily.precipitation_probability_max?.[0];
  }
  el.rain.textContent = rainNow === null || rainNow === undefined
    ? "—"
    : Math.round(rainNow) + "%";
}
