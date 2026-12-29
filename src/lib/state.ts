import { useCallback, useEffect, useState } from "react";
import { AUTONOMY, SECTORS, STATUSES, type Autonomy, type Institution, type OperationalStatus, type Sector } from "../types/schema";
import { institutionCoverage, type Atlas, type Coverage } from "./data";
import type { Lang } from "./i18n";

export type View = "map" | "analysis" | "table";
export const METRICS = ["autonomy", "cited", "suppliers"] as const;
export type Metric = (typeof METRICS)[number];
export type Table = "institutions" | "antivenoms" | "countries";
export type Theme = "light" | "dark";
export type Presentation = "liquid" | "lyophilized";
export type Selection = { type: "institution" | "country"; id: string } | null;

export interface AppState {
  lang: Lang; theme: Theme; view: View; table: Table;
  sector: Sector[]; status: OperationalStatus[]; presentation: Presentation[]; autonomy: Autonomy[];
  exports: boolean | null; taxon: string | null; selection: Selection; compare: string[];
  metric: Metric;
  /** Produtores retirados na simulação de parada. */
  off: string[];
}

export const MAX_COMPARE = 3;
const defaults = (): AppState => ({
  lang: "pt", theme: window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light", view: "map", table: "institutions",
  sector: [], status: [], presentation: [], autonomy: [], exports: null, taxon: null, selection: null, compare: [], metric: "autonomy", off: [],
});

const pick = <T extends string>(raw: string | null, allowed: readonly T[]) => (raw?.split(",") ?? []).filter((v): v is T => (allowed as readonly string[]).includes(v));
const one = <T extends string>(raw: string | null, allowed: readonly T[], fallback: T) => pick(raw, allowed)[0] ?? fallback;

export function parseState(search: string, atlas: Atlas): AppState {
  const q = new URLSearchParams(search), d = defaults();
  const [type, id] = (q.get("sel") ?? "").split(":");
  const selection: Selection = type === "i" && atlas.institution.has(id) ? { type: "institution", id } : type === "c" && atlas.country.has(id) ? { type: "country", id } : null;
  const taxon = q.get("taxon");
  return {
    lang: one(q.get("lang"), ["pt", "en"] as const, d.lang), theme: one(q.get("theme"), ["light", "dark"] as const, d.theme),
    view: one(q.get("view"), ["map", "analysis", "table"] as const, d.view), table: one(q.get("table"), ["institutions", "antivenoms", "countries"] as const, d.table),
    sector: pick(q.get("sector"), SECTORS), status: pick(q.get("status"), STATUSES), autonomy: pick(q.get("autonomy"), AUTONOMY),
    presentation: pick(q.get("pres"), ["liquid", "lyophilized"] as const),
    exports: q.get("exports") === "yes" ? true : q.get("exports") === "no" ? false : null,
    taxon: taxon && atlas.taxa.some((t) => t.name === taxon) ? taxon : null, selection,
    compare: [...new Set(q.get("compare")?.split(",") ?? [])].filter((x) => atlas.antivenom.has(x)).slice(0, MAX_COMPARE),
    metric: one(q.get("color"), METRICS, d.metric), off: [...new Set(q.get("off")?.split(",") ?? [])].filter((x) => atlas.institution.get(x)?.supply_links.length),
  };
}

export function serializeState(s: AppState): string {
  const d = defaults(), q = new URLSearchParams();
  const put = (k: string, v: string, skip: boolean) => { if (!skip) q.set(k, v); };
  put("lang", s.lang, s.lang === d.lang); put("theme", s.theme, s.theme === d.theme); put("view", s.view, s.view === d.view); put("table", s.table, s.table === d.table);
  put("sector", s.sector.join(","), !s.sector.length); put("status", s.status.join(","), !s.status.length); put("pres", s.presentation.join(","), !s.presentation.length); put("autonomy", s.autonomy.join(","), !s.autonomy.length);
  put("exports", s.exports ? "yes" : "no", s.exports === null); put("taxon", s.taxon ?? "", !s.taxon);
  if (s.selection) q.set("sel", `${s.selection.type === "institution" ? "i" : "c"}:${s.selection.id}`);
  put("color", s.metric, s.metric === d.metric); put("off", s.off.join(","), !s.off.length);
  put("compare", s.compare.join(","), !s.compare.length);
  return q.toString().replaceAll("%2C", ",").replaceAll("%3A", ":");
}

export function useAppState(atlas: Atlas) {
  const [state, set] = useState(() => parseState(location.search, atlas));
  useEffect(() => {
    const q = serializeState(state);
    history.replaceState(null, "", location.pathname + (q ? `?${q}` : "") + location.hash);
  }, [state]);
  const patch = useCallback((p: Partial<AppState>) => set((s) => ({ ...s, ...p })), []);
  return [state, patch] as const;
}

export const activeFilterCount = (s: AppState) => s.sector.length + s.status.length + s.presentation.length + s.autonomy.length + (s.exports === null ? 0 : 1) + (s.taxon ? 1 : 0);
export const clearedFilters: Partial<AppState> = { sector: [], status: [], presentation: [], autonomy: [], exports: null, taxon: null };

/** Instituições que passam em todos os filtros, com o nível de cobertura do táxon buscado (null se não há busca). */
export function filterInstitutions(atlas: Atlas, s: AppState): Map<string, Coverage | null> {
  const out = new Map<string, Coverage | null>();
  // O filtro de autonomia pega quem fica em um país da categoria ou o abastece.
  const inAutonomy = (i: Institution) => !s.autonomy.length || [i.country_iso3, ...i.supplied_countries_iso3].some((c) => { const x = atlas.country.get(c); return !!x && s.autonomy.includes(x.autonomy_status); });
  for (const i of atlas.institutions) {
    if (s.sector.length && !s.sector.includes(i.sector)) continue;
    if (s.status.length && !s.status.includes(i.operational_status)) continue;
    if (s.exports !== null && i.exports_internationally !== s.exports) continue;
    if (s.presentation.length && !atlas.productsOf.get(i.id)!.some((a) => a.presentation && s.presentation.includes(a.presentation))) continue;
    if (!inAutonomy(i)) continue;
    const coverage = s.taxon ? institutionCoverage(atlas, i.id, s.taxon) : null;
    if (s.taxon && !coverage) continue;
    out.set(i.id, coverage);
  }
  return out;
}
