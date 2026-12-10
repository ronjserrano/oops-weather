/* Next 6 days, including today. */
import { el } from "./dom.js";
import { iconFor, conditionFor } from "./icons.js";
import { weekdayLabel } from "./format.js";

export function renderDaily(data) {
  const fragment = document.createDocumentFragment();

  for (let i = 0; i < data.daily.time.length; i++) {
    const row = document.createElement("div");
    row.className = "day-row";

    const name = document.createElement("span");
    name.className = "day-name";
    name.textContent = i === 0 ? "Today" : weekdayLabel(data.daily.time[i]);

    const icon = document.createElement("span");
    icon.className = "day-icon";
    icon.innerHTML = iconFor(data.daily.weather_code[i], true);

    const cond = document.createElement("span");
    cond.className = "day-cond";
    cond.textContent = conditionFor(data.daily.weather_code[i]);

    const rain = document.createElement("span");
    rain.className = "day-rain";
    const chance = data.daily.precipitation_probability_max?.[i];
    rain.textContent = chance === null || chance === undefined
      ? "—"
      : Math.round(chance) + "%";

    const temps = document.createElement("span");
    temps.className = "day-temps";
    const high = document.createElement("b");
    high.textContent = Math.round(data.daily.temperature_2m_max[i]) + "°";
    const low = document.createElement("span");
    low.textContent = Math.round(data.daily.temperature_2m_min[i]) + "°";
    temps.appendChild(high);
    temps.appendChild(low);

    row.appendChild(name);
    row.appendChild(icon);
    row.appendChild(cond);
    row.appendChild(rain);
    row.appendChild(temps);
    fragment.appendChild(row);
  }

  el.daily.replaceChildren(fragment);
}
