// Gera public/data/americas.geo.json a partir do Natural Earth 1:50m "admin_0_map_units" (domínio público).
// Uso: node ferramentas/build_geo.mjs <ne_50m_admin_0_map_units.geojson>
import { readFileSync, writeFileSync } from "node:fs";
const src = JSON.parse(readFileSync(process.argv[2], "utf8"));
// map_units separa territórios (Guiana Francesa, Martinica…) que "countries" funde com a metrópole.
const EXTRA = { NLY: "BES", ACA: "ATG", ACB: "ATG" };
const SKIP = new Set(["SGS"]);
const KEEP = /^(North America|South America)$/;
const FORCE = new Set(["GUF", "MTQ", "GLP", "GRL", "BES", "BMU", "SPM", "MAF", "BLM", "ATG", "CUW", "ABW", "SXM"]);
const round = (c) => (typeof c[0] === "number" ? [+c[0].toFixed(3), +c[1].toFixed(3)] : c.map(round));
const by = new Map();
for (const f of src.features) {
  const gu = f.properties.GU_A3;
  const iso = EXTRA[gu] ?? f.properties.ISO_A3_EH;
  if (SKIP.has(gu) || !(KEEP.test(f.properties.CONTINENT) || FORCE.has(iso))) continue;
  const g = f.geometry;
  const polys = (g.type === "Polygon" ? [g.coordinates] : g.coordinates).map(round)
    // Ilhas do Pacífico a leste do antimeridiano (Aleutas) ficam contíguas ao Alasca.
    .map((p) => p.map((r) => (r.every(([x]) => x > 100) ? r.map(([x, y]) => [+(x - 360).toFixed(3), y]) : r)));
  if (!by.has(iso)) by.set(iso, []);
  by.get(iso).push(...polys);
}
const features = [...by].sort(([a], [b]) => a.localeCompare(b)).map(([iso3, coordinates]) => ({ type: "Feature", properties: { iso3 }, geometry: { type: "MultiPolygon", coordinates } }));
writeFileSync("public/data/americas.geo.json", JSON.stringify({ type: "FeatureCollection", features }));
console.log(features.length, "territórios:", features.map((f) => f.properties.iso3).join(" "));

// Contexto neutro (Europa e África ocidentais) para situar fornecedores fora das Américas. Opcional: 2º argumento = ne_110m_admin_0_countries.geojson
if (process.argv[3]) {
  const ctx = JSON.parse(readFileSync(process.argv[3], "utf8")).features
    .filter((f) => ["Europe", "Africa"].includes(f.properties.CONTINENT) && f.properties.ISO_A3_EH !== "RUS")
    .flatMap((f) => (f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates))
    .filter((p) => p[0].some(([x]) => x < 40) && p[0].every(([x]) => x > -30)).map(round);
  writeFileSync("public/data/context.geo.json", JSON.stringify({ type: "MultiPolygon", coordinates: ctx }));
  console.log(ctx.length, "polígonos de contexto");
}
