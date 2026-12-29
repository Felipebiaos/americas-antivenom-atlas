// Valida public/data/*.json: tipos, enums, ISO-3, integridade referencial, duplicatas e regras de rastreabilidade.
import { readFileSync } from "node:fs";
const load = (n) => JSON.parse(readFileSync(new URL(`../public/data/${n}`, import.meta.url), "utf8"));
const countries = load("countries.json"), institutions = load("institutions.json"), antivenoms = load("antivenoms.json");
const geo = new Set(load("americas.geo.json").features.map((f) => f.properties.iso3));
const errors = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const E = {
  autonomy: ["producer_exporter", "producer_partial", "import_dependent", "no_medically_important_snakes"],
  subregion: ["North America", "Central America", "Caribbean", "South America"],
  sector: ["public", "private", "public_private"],
  status: ["active", "partial_gmp_upgrade", "inactive_historical"],
  precision: ["site", "city"],
  basis: ["domestic", "registration", "documented_supply"],
  valency: ["monovalent", "polyvalent"],
  format: ["IgG", "F(ab')2", "Fab", null],
  presentation: ["liquid", "lyophilized", null],
  host: ["equine", "ovine", "donkey", null],
  cold: [true, false, null],
  pool: ["package_insert", "paho_lab_survey", "who_database", "multiple_sources", "not_confirmed"],
  evidence: ["manufacturer_claim", "independent_evidence"],
};
const oneOf = (w, k, v, list) => list.includes(v) || err(w, `${k} inválido: ${JSON.stringify(v)}`);
const isUrl = (v) => { try { return /^https?:$/.test(new URL(v).protocol) && !/\s/.test(v); } catch { return false; } };
const urlOrNull = (w, k, v) => v === null || isUrl(v) || err(w, `${k} não é URL nem null`);
const uniq = (w, k, a) => Array.isArray(a) ? new Set(a).size === a.length || err(w, `${k} com duplicatas`) : err(w, `${k} deve ser lista`);
const text = (w, k, v) => (v && v.pt?.trim() && v.en?.trim()) || err(w, `${k} precisa de texto em pt e en`);
const isDate = (s) => { const d = new Date(s + "T00:00:00Z"); return /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(+d) && d.toISOString().startsWith(s); };
const BINOMIAL = /^[A-Z][a-z]+ [a-z]+$/;
const year = (w, k, v) => v === null || (Number.isInteger(v) && v >= 1800 && v <= new Date().getFullYear()) || err(w, `${k} fora do intervalo`);
const trace = (w, r) => {
  if (!r.last_verified || !isDate(r.last_verified)) err(w, "last_verified deve ser YYYY-MM-DD");
  uniq(w, "source_urls", r.source_urls);
  if (!r.source_urls?.length) err(w, "sem nenhuma fonte");
  r.source_urls?.forEach((u) => isUrl(u) || err(w, `fonte inválida: ${u}`));
};
const ids = (name, list, key) => { const s = new Set(); for (const r of list) { if (s.has(r[key])) err(name, `duplicado: ${r[key]}`); s.add(r[key]); } return s; };
const iso = ids("countries", countries, "iso3"), instIds = ids("institutions", institutions, "id"); ids("antivenoms", antivenoms, "id");

for (const g of geo) iso.has(g) || err("geo", `${g} está no mapa e não em countries.json`);
for (const c of countries) {
  const w = `countries/${c.iso3}`;
  /^[A-Z]{3}$/.test(c.iso3) || err(w, "iso3 inválido");
  geo.has(c.iso3) || err(w, "sem geometria no mapa");
  if (!c.name || !c.name_pt) err(w, "nome ausente");
  oneOf(w, "autonomy_status", c.autonomy_status, E.autonomy); oneOf(w, "subregion", c.subregion, E.subregion);
  uniq(w, "genera", c.medically_important_genera); uniq(w, "species", c.medically_important_species); uniq(w, "suppliers", c.supplied_by_institution_ids);
  c.medically_important_species.forEach((s) => BINOMIAL.test(s) || err(w, `binômio inválido: ${s}`));
  const g = [...new Set(c.medically_important_species.map((s) => s.split(" ")[0]))].sort().join();
  if (g !== [...c.medically_important_genera].sort().join()) err(w, "gêneros não batem com as espécies");
  if ((c.autonomy_status === "no_medically_important_snakes") !== (c.medically_important_species.length === 0)) err(w, "autonomia incoerente com a lista de espécies");
  const expected = institutions.filter((i) => i.supplied_countries_iso3.includes(c.iso3)).map((i) => i.id).sort().join();
  if (expected !== [...c.supplied_by_institution_ids].sort().join()) err(w, `fornecedores não espelham institutions.json (esperado: ${expected})`);
  const own = institutions.filter((i) => i.country_iso3 === c.iso3 && i.operational_status !== "inactive_historical" && i.supplied_countries_iso3.includes(c.iso3));
  if (c.autonomy_status.startsWith("producer") && !own.length) err(w, "marcado como produtor sem produtor ativo");
  if (c.autonomy_status === "import_dependent" && own.length) err(w, "marcado como dependente mas tem produtor ativo");
  if (c.autonomy_status === "producer_exporter" && !own.some((i) => i.exports_internationally)) err(w, "marcado como exportador sem exportador");
  if (!Array.isArray(c.unattributed_supply)) err(w, "unattributed_supply deve ser lista");
  else c.unattributed_supply.forEach((u) => { BINOMIAL.test(u.species) || err(w, `binômio inválido: ${u.species}`); isUrl(u.source_url) || err(w, `compra de ${u.species} sem fonte`); });
  text(w, "epidemiological_note", c.epidemiological_note); trace(w, c);
}
for (const i of institutions) {
  const w = `institutions/${i.id}`;
  if (!i.name || !i.short_name || !i.city) err(w, "nome/cidade ausente");
  if (i.outside_americas ? iso.has(i.country_iso3) : !iso.has(i.country_iso3)) err(w, `país incoerente: ${i.country_iso3}`);
  const [la, lo] = i.coordinates ?? []; if (!(Math.abs(la) <= 90 && Math.abs(lo) <= 180)) err(w, "coordenadas inválidas");
  oneOf(w, "precision", i.coordinates_precision, E.precision); oneOf(w, "sector", i.sector, E.sector); oneOf(w, "status", i.operational_status, E.status);
  year(w, "founded_year", i.founded_year); year(w, "status_evidence_year", i.status_evidence_year);
  for (const b of ["relapa_member", "exports_internationally", "outside_americas"]) typeof i[b] === "boolean" || err(w, `${b} deve ser booleano`);
  uniq(w, "supplied_countries_iso3", i.supplied_countries_iso3);
  i.supplied_countries_iso3.forEach((c) => iso.has(c) || err(w, `ISO desconhecido: ${c}`));
  if (i.supply_links.map((l) => l.iso3).sort().join() !== [...i.supplied_countries_iso3].sort().join()) err(w, "supply_links não espelha supplied_countries_iso3");
  for (const l of i.supply_links) {
    oneOf(w, "basis", l.basis, E.basis); year(w, "supply year", l.year); isUrl(l.source_url) || err(w, `rota ${l.iso3} sem fonte`);
    if (l.antivenom_ids !== null) {
      uniq(w, `rota ${l.iso3}: antivenom_ids`, l.antivenom_ids);
      if (!l.antivenom_ids?.length) err(w, `rota ${l.iso3}: antivenom_ids vazio (use null se a fonte não nomeia o soro)`);
      l.antivenom_ids?.forEach((a) => antivenoms.some((x) => x.id === a && x.institution_id === i.id) || err(w, `rota ${l.iso3}: soro ${a} não é desta instituição`));
    }
    if ((l.basis === "domestic") !== (l.iso3 === i.country_iso3)) err(w, `rota ${l.iso3}: "domestic" só vale para o próprio país`);
  }
  if (i.exports_internationally !== i.supplied_countries_iso3.some((c) => c !== i.country_iso3)) err(w, "exports_internationally incoerente com as rotas");
  if (i.operational_status === "inactive_historical" && i.supplied_countries_iso3.length) err(w, "inativa não pode ter rotas de fornecimento");
  urlOrNull(w, "website_url", i.website_url); text(w, "notes", i.notes);
  if (i.regulatory_alert) { text(w, "regulatory_alert", i.regulatory_alert); isUrl(i.regulatory_alert.url) || err(w, "alerta sem fonte"); }
  trace(w, i);
}
for (const a of antivenoms) {
  const w = `antivenoms/${a.id}`;
  instIds.has(a.institution_id) || err(w, `institution_id inexistente: ${a.institution_id}`);
  if (!a.commercial_name) err(w, "nome ausente");
  oneOf(w, "valency", a.valency, E.valency); oneOf(w, "format", a.antibody_format, E.format); oneOf(w, "presentation", a.presentation, E.presentation);
  oneOf(w, "host", a.host_animal, E.host); oneOf(w, "cold_chain", a.cold_chain_required, E.cold); oneOf(w, "pool_basis", a.pool_basis, E.pool);
  uniq(w, "pool", a.immunizing_pool); uniq(w, "genera", a.target_genera); uniq(w, "registered", a.registered_countries_iso3);
  if ((a.immunizing_pool.length === 0) !== (a.pool_basis === "not_confirmed")) err(w, "pool vazio exige pool_basis not_confirmed (e vice-versa)");
  a.immunizing_pool.forEach((s) => { BINOMIAL.test(s) || err(w, `binômio inválido: ${s}`); a.target_genera.includes(s.split(" ")[0]) || err(w, `${s} fora de target_genera`); });
  const ps = a.paraspecific_coverage.map((p) => p.species); uniq(w, "paraspecific", ps);
  a.paraspecific_coverage.forEach((p) => { BINOMIAL.test(p.species) || err(w, `binômio inválido: ${p.species}`); oneOf(w, "evidence_level", p.evidence_level, E.evidence); if (a.immunizing_pool.includes(p.species)) err(w, `${p.species} está no pool e na cobertura paraespecífica`); });
  if (a.immunizing_pool.length > 1 && a.valency !== "polyvalent") err(w, "valência incoerente com o pool");
  a.registered_countries_iso3.forEach((c) => iso.has(c) || err(w, `ISO desconhecido: ${c}`));
  urlOrNull(w, "package_insert_url", a.package_insert_url); urlOrNull(w, "who_profile_url", a.who_profile_url); if (a.notes) text(w, "notes", a.notes); trace(w, a);
}
if (errors.length) { console.error(`✗ ${errors.length} erro(s)\n` + errors.map((e) => "  - " + e).join("\n")); process.exit(1); }
console.log(`✓ Dados válidos: ${countries.length} países/territórios, ${institutions.length} instituições, ${antivenoms.length} antivenenos, 0 erros.`);
