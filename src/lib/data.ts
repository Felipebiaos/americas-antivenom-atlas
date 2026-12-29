import type { FeatureCollection, MultiPolygon } from "geojson";
import type { Antivenom, Country, EvidenceLevel, Institution } from "../types/schema";

export type AmericasGeo = FeatureCollection<MultiPolygon, { iso3: string }>;

export interface Atlas {
  countries: Country[];
  institutions: Institution[];
  antivenoms: Antivenom[];
  geo: AmericasGeo;
  /** Europa e África, só para situar fornecedores externos. */
  context: MultiPolygon;
  country: Map<string, Country>;
  institution: Map<string, Institution>;
  antivenom: Map<string, Antivenom>;
  productsOf: Map<string, Antivenom[]>;
  taxa: Taxon[];
  /** Data de verificação mais antiga do dataset. */
  verified: string;
}

export interface Taxon { name: string; rank: "genus" | "species" }

export async function loadAtlas(): Promise<Atlas> {
  const get = async <T,>(file: string): Promise<T> => {
    const r = await fetch(`${import.meta.env.BASE_URL}data/${file}`);
    if (!r.ok) throw new Error(`${file}: HTTP ${r.status}`);
    return r.json() as Promise<T>;
  };
  const [countries, institutions, antivenoms, geo, context] = await Promise.all([
    get<Country[]>("countries.json"), get<Institution[]>("institutions.json"), get<Antivenom[]>("antivenoms.json"), get<AmericasGeo>("americas.geo.json"), get<MultiPolygon>("context.geo.json"),
  ]);
  const productsOf = new Map<string, Antivenom[]>(institutions.map((i) => [i.id, []]));
  antivenoms.forEach((a) => productsOf.get(a.institution_id)?.push(a));
  const species = new Set<string>();
  countries.forEach((c) => c.medically_important_species.forEach((s) => species.add(s)));
  antivenoms.forEach((a) => { a.immunizing_pool.forEach((s) => species.add(s)); a.paraspecific_coverage.forEach((p) => species.add(p.species)); });
  const genera = new Set([...species].map(genusOf));
  const taxa: Taxon[] = [
    ...[...genera].sort().map((name) => ({ name, rank: "genus" as const })),
    ...[...species].sort().map((name) => ({ name, rank: "species" as const })),
  ];
  return {
    countries, institutions, antivenoms, geo, context, productsOf, taxa,
    country: new Map(countries.map((c) => [c.iso3, c])),
    institution: new Map(institutions.map((i) => [i.id, i])),
    antivenom: new Map(antivenoms.map((a) => [a.id, a])),
    verified: [...countries, ...institutions, ...antivenoms].map((r) => r.last_verified).sort()[0],
  };
}

export const genusOf = (species: string) => species.split(" ")[0];
export const isGenus = (taxon: string) => !taxon.includes(" ");
export const matchesTaxon = (species: string, taxon: string) => (isGenus(taxon) ? genusOf(species) === taxon : species === taxon);

/** Do melhor para o pior. "unconfirmed": o gênero é alvo do soro, mas o pool não tem fonte. Só vale em busca por gênero: para uma espécie seria adivinhação. */
export type Coverage = "homologous" | EvidenceLevel | "unconfirmed";
const RANK: Coverage[] = ["homologous", "independent_evidence", "manufacturer_claim", "unconfirmed"];
export const bestCoverage = (list: (Coverage | null)[]): Coverage | null => RANK.find((r) => list.includes(r)) ?? null;

export function productCoverage(a: Antivenom, taxon: string): Coverage | null {
  if (a.immunizing_pool.some((s) => matchesTaxon(s, taxon))) return "homologous";
  const para = a.paraspecific_coverage.filter((p) => matchesTaxon(p.species, taxon)).map((p) => p.evidence_level);
  if (para.length) return bestCoverage(para);
  return isGenus(taxon) && a.pool_basis === "not_confirmed" && a.target_genera.includes(taxon) ? "unconfirmed" : null;
}

export const institutionCoverage = (atlas: Atlas, id: string, taxon: string) =>
  bestCoverage((atlas.productsOf.get(id) ?? []).map((a) => productCoverage(a, taxon)));

export const nativeCountries = (atlas: Atlas, taxon: string) =>
  atlas.countries.filter((c) => c.medically_important_species.some((s) => matchesTaxon(s, taxon)));

/** Soros que chegam ao país por esse fornecedor: os que a fonte nomeia ou, se ela não nomeia, todos. */
export function productsFor(atlas: Atlas, institutionId: string, iso3: string): Antivenom[] {
  const all = atlas.productsOf.get(institutionId) ?? [];
  const named = atlas.institution.get(institutionId)?.supply_links.find((l) => l.iso3 === iso3)?.antivenom_ids;
  return named ? all.filter((a) => named.includes(a.id)) : all;
}

/** Países onde o táxon ocorre e nenhum fornecedor documentado declara cobertura para ele. */
export const taxonGaps = (atlas: Atlas, taxon: string) =>
  nativeCountries(atlas, taxon).filter((c) => !c.unattributed_supply.some((u) => matchesTaxon(u.species, taxon)) && !c.supplied_by_institution_ids.some((id) => productsFor(atlas, id, c.iso3).some((a) => productCoverage(a, taxon))));

/** Fração dos campos verificáveis que têm valor. */
export function completeness(r: Institution | Antivenom): { filled: number; total: number } {
  const fields: unknown[] = "commercial_name" in r
    ? [r.antibody_format, r.presentation, r.cold_chain_required, r.host_animal, r.immunizing_pool.length || null, r.package_insert_url, r.who_profile_url]
    : [r.founded_year, r.website_url, r.status_evidence_year, r.coordinates_precision === "site" || null, r.source_urls.length || null];
  return { filled: fields.filter((f) => f !== null).length, total: fields.length };
}

export const foreignSuppliers = (atlas: Atlas, c: Country) =>
  c.supplied_by_institution_ids.map((id) => atlas.institution.get(id)!).filter((i) => i.country_iso3 !== c.iso3);
