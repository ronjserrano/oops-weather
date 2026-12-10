/* A generated starfield keeps the night sky image-free. */
export function makeStars(container) {
  if (!container) return;

  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 1000 700");
  svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
  svg.setAttribute("focusable", "false");

  let circle;
  for (let i = 0; i < 170; i++) {
    circle = document.createElementNS(NS, "circle");
    circle.setAttribute("cx", (Math.random() * 1000).toFixed(1));
    circle.setAttribute("cy", (Math.random() * 700).toFixed(1));
    circle.setAttribute("r", (Math.random() * 1.2 + 0.25).toFixed(2));
    circle.setAttribute("fill", "#ffffff");
    circle.setAttribute("opacity", (0.25 + Math.random() * 0.65).toFixed(2));
    svg.appendChild(circle);
  }

  for (let i = 0; i < 10; i++) {
    circle = document.createElementNS(NS, "circle");
    circle.setAttribute("cx", (Math.random() * 1000).toFixed(1));
    circle.setAttribute("cy", (Math.random() * 700).toFixed(1));
    circle.setAttribute("r", (1.5 + Math.random()).toFixed(2));
    circle.setAttribute("fill", "#d7e4ff");
    circle.setAttribute("opacity", "0.95");
    svg.appendChild(circle);
  }

  container.replaceChildren(svg);
}
