/* Tiny zero-dependency include expander.
   Edit src/layout.html and src/sections/*.html, then run:

     node build.mjs

   It writes the flat index.html that GitHub Pages serves. */
import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));

async function expand(html, trail) {
  const include = /<!--\s*include:\s*([^\s]+)\s*-->/g;
  let out = "";
  let last = 0;
  let match;

  while ((match = include.exec(html)) !== null) {
    out += html.slice(last, match.index);

    const rel = match[1];
    const file = join(root, "src", rel);

    if (trail.includes(file)) {
      throw new Error("Circular include: " + [...trail, file].join(" -> "));
    }

    const source = await readFile(file, "utf8");
    out += await expand(source, [...trail, file]);
    last = include.lastIndex;
  }

  out += html.slice(last);
  return out;
}

const layout = await readFile(join(root, "src", "layout.html"), "utf8");
const html = await expand(layout, [join(root, "src", "layout.html")]);

await writeFile(join(root, "index.html"), html, "utf8");
console.log("Built index.html (" + html.length.toLocaleString() + " bytes)");
