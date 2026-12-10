/* Next 12 hours, starting at the current hour. */
import { el } from "./dom.js";
import { iconFor } from "./icons.js";
import { hourLabel } from "./format.js";

export function renderHourly(data, index) {
  const fragment = document.createDocumentFragment();
  const end = Math.min(index + 12, data.hourly.time.length);

  for (let i = index; i < end; i++) {
    const item = document.createElement("div");
    item.className = "hour" + (i === index ? " hour--now" : "");

    const time = document.createElement("p");
    time.className = "hour-time";
    time.textContent = i === index ? "Now" : hourLabel(data.hourly.time[i]);

    const icon = document.createElement("div");
    icon.className = "hour-icon";
    const isDay = data.hourly.is_day
      ? Boolean(data.hourly.is_day[i])
      : Boolean(data.current.is_day);
    icon.innerHTML = iconFor(data.hourly.weather_code[i], isDay);

    const temp = document.createElement("div");
    temp.className = "hour-temp";
    temp.textContent = Math.round(data.hourly.temperature_2m[i]) + "°";

    const rain = document.createElement("div");
    rain.className = "hour-rain";
    const chance = data.hourly.precipitation_probability?.[i];
    rain.textContent = chance !== null && chance !== undefined && chance >= 5
      ? Math.round(chance) + "%"
      : "";

    item.appendChild(time);
    item.appendChild(icon);
    item.appendChild(temp);
    item.appendChild(rain);
    fragment.appendChild(item);
  }

  el.hourly.replaceChildren(fragment);
}
