import type { Antivenom, Country, Institution } from "../types/schema";
import { bestCoverage, genusOf, matchesTaxon, productCoverage, productsFor, type Atlas, type Coverage } from "./data";

/**
 * O que os soros dos fornecedores documentados dizem sobre uma espécie:
 * pool = veneno no pool; cross = cobertura cruzada declarada ou publicada;
 * genus = o gênero é contemplado, a espécie não é citada; gap = nenhum soro para o gênero.
 */
export const TIERS = ["pool", "cross", "genus", "gap"] as const;
export type Tier = (typeof TIERS)[number];

export function speciesTier(products: Antivenom[], species: string, unattributed: string[] = []): Tier {
  const best = bestCoverage(products.map((a) => productCoverage(a, species)));
  if (best === "homologous" || unattributed.includes(species)) return "pool";
  if (best) return "cross";
  const genus = genusOf(species);
  return unattributed.some((s) => genusOf(s) === genus) || products.some((a) => a.target_genera.includes(genus) || productCoverage(a, genus)) ? "genus" : "gap";
}

export interface Scope {
  /** Instituições consideradas (filtros da página menos as que estão fora na simulação). */
  suppliers: ReadonlySet<string>;
  /** Filtro de apresentação: vale para o soro, não só para o fabricante. */
  accepts: (a: Antivenom) => boolean;
  taxon: string | null;
}

export interface CountryCoverage {
  country: Country;
  species: Record<Tier, string[]>;
  total: number;
  suppliers: Institution[];
}

export function countryCoverage(atlas: Atlas, c: Country, scope: Scope): CountryCoverage {
  const suppliers = c.supplied_by_institution_ids.filter((id) => scope.suppliers.has(id)).map((id) => atlas.institution.get(id)!);
  const products = suppliers.flatMap((i) => productsFor(atlas, i.id, c.iso3)).filter(scope.accepts);
  const species: Record<Tier, string[]> = { pool: [], cross: [], genus: [], gap: [] };
  const list = c.medically_important_species.filter((s) => !scope.taxon || matchesTaxon(s, scope.taxon));
  if (suppliers.length) for (const s of list) species[speciesTier(products, s, c.unattributed_supply.map((u) => u.species))].push(s);
  return { country: c, species, total: list.length, suppliers };
}

/** Parcela das espécies citadas por nome em algum soro (pool ou cobertura cruzada); null sem fornecedor. */
export const citedShare = (r: CountryCoverage): number | null => (r.suppliers.length && r.total ? (r.species.pool.length + r.species.cross.length) / r.total : null);

export interface Reach { institution: Institution; sole: Country[]; shared: Country[]; domestic: Country | null }

/** Para cada fabricante, os países que abastece fora do seu, separados pelos que não têm outro fornecedor. */
export function supplierReach(atlas: Atlas, scope: Scope, countries: ReadonlySet<string>): Reach[] {
  return atlas.institutions.filter((i) => scope.suppliers.has(i.id) && i.supply_links.length).map((institution) => {
    const r: Reach = { institution, sole: [], shared: [], domestic: null };
    for (const iso of institution.supplied_countries_iso3) {
      const c = atlas.country.get(iso)!;
      if (iso === institution.country_iso3) { r.domestic = c; continue; }
      if (!countries.has(iso)) continue;
      (c.supplied_by_institution_ids.filter((id) => scope.suppliers.has(id)).length === 1 ? r.sole : r.shared).push(c);
    }
    return r;
  }).filter((r) => r.sole.length + r.shared.length > 0).sort((a, b) => b.sole.length + b.shared.length - a.sole.length - a.shared.length || b.sole.length - a.sole.length);
}

export interface MatrixRow { species: string; countries: number; cells: (Coverage | null)[] }

export function coverageMatrix(atlas: Atlas, genus: string, scope: Scope): { makers: Institution[]; rows: MatrixRow[] } {
  const products = (i: Institution) => atlas.productsOf.get(i.id)!.filter(scope.accepts);
  const makers = atlas.institutions.filter((i) => scope.suppliers.has(i.id) && i.operational_status !== "inactive_historical" && bestCoverage(products(i).map((a) => productCoverage(a, genus))) && products(i).some((a) => productCoverage(a, genus) !== "unconfirmed" && productCoverage(a, genus)));
  const native = new Map<string, number>();
  for (const c of atlas.countries) for (const s of c.medically_important_species) if (genusOf(s) === genus) native.set(s, (native.get(s) ?? 0) + 1);
  const rows = [...native].filter(([s]) => !scope.taxon || matchesTaxon(s, scope.taxon)).map(([species, countries]) => ({ species, countries, cells: makers.map((i) => bestCoverage(products(i).map((a) => productCoverage(a, species)))) }));
  const score = (r: MatrixRow) => r.cells.reduce((n, c) => n + (c === "homologous" ? 100 : c ? 1 : 0), 0);
  return { makers, rows: rows.sort((a, b) => score(b) - score(a) || b.countries - a.countries || a.species.localeCompare(b.species)) };
}
