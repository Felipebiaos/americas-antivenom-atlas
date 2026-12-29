import { useMemo, useState, type ReactNode } from "react";
import { productCoverage, nativeCountries, type Atlas, type Coverage } from "../lib/data";
import { download, toCsv } from "../lib/export";
import { useT, type Key } from "../lib/i18n";
import type { AppState, Table } from "../lib/state";
import type { Antivenom, Country, Institution } from "../types/schema";
import { Sp, Status, Toggle } from "./ui";

interface Col<R> { key: Key; sort: (r: R) => string | number; cell?: (r: R) => ReactNode }

function Grid<R>({ cols, rows, id, open }: { cols: Col<R>[]; rows: R[]; id: (r: R) => string; open: (r: R) => void }) {
  const { t, lang } = useT();
  const [by, setBy] = useState<{ i: number; dir: 1 | -1 }>({ i: 0, dir: 1 });
  const sorted = useMemo(() => {
    const s = cols[by.i].sort;
    return [...rows].sort((a, b) => { const x = s(a), y = s(b); return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), lang)) * by.dir; });
  }, [rows, cols, by, lang]);
  return (
    <table className="w-full border-collapse text-sm">
      <thead><tr>{cols.map((c, i) => <th key={c.key} scope="col" aria-sort={by.i === i ? (by.dir === 1 ? "ascending" : "descending") : "none"} className="sticky top-0 z-10 bg-panel p-0 text-left shadow-[inset_0_-1px_0_var(--line)]">
        <button type="button" className="w-full whitespace-nowrap px-3 py-2.5 text-left font-semibold hover:bg-hover" onClick={() => setBy({ i, dir: by.i === i && by.dir === 1 ? -1 : 1 })}>{t(c.key)}<span aria-hidden className="ml-1 text-muted">{by.i === i ? (by.dir === 1 ? "↑" : "↓") : ""}</span></button></th>)}</tr></thead>
      <tbody>{sorted.map((r) => <tr key={id(r)} className="border-b border-line hover:bg-hover">{cols.map((c, i) => <td key={c.key} className="px-3 py-2 align-top">{i === 0 ? <button type="button" className="link text-left font-medium" onClick={() => open(r)}>{c.cell ? c.cell(r) : c.sort(r)}</button> : c.cell ? c.cell(r) : c.sort(r)}</td>)}</tr>)}</tbody>
    </table>
  );
}

export function TableView({ atlas, state, patch, visible }: { atlas: Atlas; state: AppState; patch: (p: Partial<AppState>) => void; visible: Map<string, Coverage | null> }) {
  const { t, lang } = useT();
  const cname = (iso: string) => { const c = atlas.country.get(iso); return c ? (lang === "pt" ? c.name_pt : c.name) : iso; };
  const inst = useMemo(() => atlas.institutions.filter((i) => visible.has(i.id)), [atlas, visible]);
  const prods = useMemo(() => atlas.antivenoms.filter((a) => visible.has(a.institution_id) && (!state.taxon || productCoverage(a, state.taxon)) && (!state.presentation.length || (a.presentation && state.presentation.includes(a.presentation)))), [atlas, visible, state.taxon, state.presentation]);
  const ctry = useMemo(() => { const n = state.taxon ? new Set(nativeCountries(atlas, state.taxon)) : null; return atlas.countries.filter((c) => (!state.autonomy.length || state.autonomy.includes(c.autonomy_status)) && (!n || n.has(c))); }, [atlas, state.autonomy, state.taxon]);
  const rows: Record<Table, object[]> = { institutions: inst, antivenoms: prods, countries: ctry };
  const cur = rows[state.table];

  const iCols = useMemo<Col<Institution>[]>(() => [
    { key: "institution", sort: (i) => i.short_name }, { key: "country", sort: (i) => cname(i.country_iso3) }, { key: "sector", sort: (i) => t(i.sector) }, { key: "status", sort: (i) => t(i.operational_status), cell: (i) => <Status i={i} /> },
    { key: "founded", sort: (i) => i.founded_year ?? 9999, cell: (i) => i.founded_year ?? <span className="text-muted">{t("notFound")}</span> },
    { key: "exports", sort: (i) => t(i.exports_internationally ? "yes" : "no") }, { key: "suppliesTo", sort: (i) => i.supplied_countries_iso3.length, cell: (i) => i.supplied_countries_iso3.map(cname).join(", ") || "–" },
  ], [t, lang, atlas]);
  const aCols = useMemo<Col<Antivenom>[]>(() => [
    { key: "antivenom", sort: (a) => a.commercial_name }, { key: "manufacturer", sort: (a) => atlas.institution.get(a.institution_id)!.short_name }, { key: "status", sort: (a) => t(atlas.institution.get(a.institution_id)!.operational_status), cell: (a) => <Status i={atlas.institution.get(a.institution_id)!} /> },
    { key: "format", sort: (a) => a.antibody_format ?? "", cell: (a) => a.antibody_format ?? <span className="text-muted">{t("notFound")}</span> }, { key: "presentation", sort: (a) => (a.presentation ? t(a.presentation) : ""), cell: (a) => (a.presentation ? t(a.presentation) : <span className="text-muted">{t("notFound")}</span>) },
    { key: "pool", sort: (a) => a.immunizing_pool.length, cell: (a) => a.immunizing_pool.length ? <Sp>{a.immunizing_pool.join(", ")}</Sp> : <span className="text-muted">{t("notFound")}</span> },
  ], [t, lang, atlas]);
  const cCols = useMemo<Col<Country>[]>(() => [
    { key: "country", sort: (c) => cname(c.iso3) }, { key: "autonomy", sort: (c) => t(c.autonomy_status), cell: (c) => <span className="flex items-center gap-2"><span className={`swatch swatch-${c.autonomy_status}`} aria-hidden />{t(c.autonomy_status)}</span> },
    { key: "species", sort: (c) => c.medically_important_species.length }, { key: "genera", sort: (c) => c.medically_important_genera.join(), cell: (c) => <Sp>{c.medically_important_genera.join(", ") || "–"}</Sp> },
    { key: "suppliers", sort: (c) => c.supplied_by_institution_ids.length, cell: (c) => c.supplied_by_institution_ids.map((i) => atlas.institution.get(i)!.short_name).join(", ") || "–" },
  ], [t, lang, atlas]);

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-2.5">
        {(["institutions", "antivenoms", "countries"] as const).map((k) => <Toggle key={k} on={state.table === k} onClick={() => patch({ table: k })}>{t(k)} <span className="tabular-nums opacity-70">{rows[k].length}</span></Toggle>)}
        <span className="grow" />
        <button type="button" className="btn" disabled={!cur.length} onClick={() => download(`antivenom-atlas-${state.table}.csv`, toCsv(cur), "text/csv")}>{t("exportCsv")}</button>
        <button type="button" className="btn" disabled={!cur.length} onClick={() => download(`antivenom-atlas-${state.table}.json`, JSON.stringify(cur, null, 2), "application/json")}>{t("exportJson")}</button>
      </div>
      <div className={`relative min-h-0 grow overflow-auto ${state.compare.length ? "pb-28" : "pb-16 lg:pb-0"}`}>
        {!cur.length ? <p className="p-6 text-muted">{t("noneMatch")}</p>
          : state.table === "institutions" ? <Grid key="i" cols={iCols} rows={inst} id={(r) => r.id} open={(r) => patch({ selection: { type: "institution", id: r.id } })} />
          : state.table === "antivenoms" ? <Grid key="a" cols={aCols} rows={prods} id={(r) => r.id} open={(r) => patch({ selection: { type: "institution", id: r.institution_id } })} />
          : <Grid key="c" cols={cCols} rows={ctry} id={(r) => r.iso3} open={(r) => patch({ selection: { type: "country", id: r.iso3 } })} />}
      </div>
    </div>
  );
}
