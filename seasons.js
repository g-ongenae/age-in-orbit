import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
const { Seasons } = createRequire(import.meta.url)("astronomy-engine");
const years = [];
for (let year = 1800; year <= 2200; year++) {
  const { mar_equinox, jun_solstice, sep_equinox, dec_solstice } =
    Seasons(year);
  years.push(
    [mar_equinox, jun_solstice, sep_equinox, dec_solstice].map((t) =>
      t.date.getTime(),
    ),
  );
}
writeFileSync(
  "docs/seasons.js",
  "export default [\n" +
    years.map((y) => JSON.stringify(y)).join(",\n") +
    "\n]\n",
);
