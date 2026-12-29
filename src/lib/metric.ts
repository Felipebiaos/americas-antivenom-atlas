import { citedShare, countryCoverage, type Scope } from "./analysis";
import type { Atlas } from "./data";
import type { Key } from "./i18n";
import type { Metric } from "./state";

type FillKey = "producer_exporter" | "producer_partial" | "import_dependent" | "no_medically_important_snakes" | "low" | "mid" | "high" | "alert" | "unknown";
export interface Fill { key: FillKey; label: Key }

/** O Leaflet pinta em SVG com atributos, então as cores ficam aqui e repetem as variáveis de index.css. */
export const FILLS: Record<"light" | "dark", Record<FillKey, string>> = {
  light: { producer_exporter: "#1d6f72", producer_partial: "#8fc0b4", import_dependent: "#e08a3c", no_medically_important_snakes: "#c3c8c4", low: "#79bdb3", mid: "#2b9a94", high: "#00605f", alert: "#c9661a", unknown: "#f6f7f3" },
  dark: { producer_exporter: "#2f9a99", producer_partial: "#5d8f86", import_dependent: "#d97f34", no_medically_important_snakes: "#4b5452", low: "#22625c", mid: "#1f9a92", high: "#86ddd3", alert: "#d9772c", unknown: "#10181a" },
};

const BASE: Record<Exclude<Metric, "autonomy">, [string, Key][]> = {
  cited: [["low", "cited_low"], ["mid", "cited_mid"], ["high", "cited_high"], ["unknown", "noneKnown"], ["none", "no_medically_important_snakes"]],
  suppliers: [["low", "sup_1"], ["mid", "sup_2"], ["high", "sup_3"], ["unknown", "noneKnown"], ["none", "no_medically_important_snakes"]],
};

/** Só mostra a cor de alerta quando ela aparece no mapa. */
export function metricLegend(metric: Metric, fills: Map<string, Fill>): [string, Key][] {
  if (metric === "autonomy") return [];
  const alerts = [...new Set([...fills.values()].filter((f) => f.key === "alert").map((f) => f.label))];
  const filtered = [...fills.values()].some((f) => f.label === "filteredOut");
  return [...alerts.map((l): [string, Key] => ["alert", l]), ...BASE[metric].map(([k, l]): [string, Key] => [k, k === "unknown" && filtered ? "filteredOut" : l])];
}

export function mapFills(atlas: Atlas, metric: Metric, scope: Scope, baseline: Scope): Map<string, Fill> {
  return new Map(atlas.countries.map((c): [string, Fill] => {
    if (metric === "autonomy" || !c.medically_important_species.length) return [c.iso3, { key: c.autonomy_status, label: c.autonomy_status }];
    const r = countryCoverage(atlas, c, scope), share = citedShare(r), n = r.suppliers.length;
    if (!n && countryCoverage(atlas, c, baseline).suppliers.length) return [c.iso3, { key: "alert", label: "lostShort" }];
    if (!n) return [c.iso3, { key: "unknown", label: c.supplied_by_institution_ids.length ? "filteredOut" : "noneKnown" }];
    if (metric === "suppliers") return [c.iso3, n === 1 ? { key: "low", label: "sup_1" } : n === 2 ? { key: "mid", label: "sup_2" } : { key: "high", label: "sup_3" }];
    if (share === null) return [c.iso3, { key: "no_medically_important_snakes", label: "notApplicable" }];
    return [c.iso3, share === 0 ? { key: "alert", label: "cited_none" } : share <= 1 / 3 ? { key: "low", label: "cited_low" } : share <= 2 / 3 ? { key: "mid", label: "cited_mid" } : { key: "high", label: "cited_high" }];
  }));
}
