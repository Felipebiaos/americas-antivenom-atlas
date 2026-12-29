import { useEffect, useMemo, useState } from "react";
import { AnalysisView } from "./components/AnalysisView";
import { CompareModal, CompareTray } from "./components/Compare";
import { Drawer } from "./components/Drawer";
import { MapView } from "./components/MapView";
import { Methodology } from "./components/Methodology";
import { SearchBox } from "./components/SearchBox";
import { MapLegend, Sidebar } from "./components/Sidebar";
import { SimulationChips } from "./components/Simulation";
import { TableView } from "./components/TableView";
import { I, Icon } from "./components/ui";
import { loadAtlas, type Atlas } from "./lib/data";
import { I18n, makeT } from "./lib/i18n";
import type { Scope } from "./lib/analysis";
import { mapFills } from "./lib/metric";
import { METRICS, activeFilterCount, filterInstitutions, useAppState, type Metric } from "./lib/state";

export function App() {
  const [atlas, setAtlas] = useState<Atlas | null>(null), [error, setError] = useState(false);
  const load = () => { setError(false); loadAtlas().then(setAtlas, (e) => { console.error(e); setError(true); }); };
  useEffect(load, []);
  const t = makeT("pt");
  if (error) return <div className="grid h-dvh place-items-center"><div className="text-center"><p>{t("loadError")}</p><button type="button" className="btn mt-3" onClick={load}>{t("retry")}</button></div></div>;
  if (!atlas) return <div className="grid h-dvh place-items-center text-muted" role="status">{t("loading")}</div>;
  return <Shell atlas={atlas} />;
}

function Shell({ atlas }: { atlas: Atlas }) {
  const [state, patch] = useAppState(atlas);
  const [modal, setModal] = useState<"methodology" | "compare" | null>(null), [filters, setFilters] = useState(false);
  const { lang, theme, view, selection } = state;
  const t = useMemo(() => makeT(lang), [lang]);
  const i18n = useMemo(() => ({ t, lang }), [t, lang]);
  const { sector, status, presentation, autonomy, exports, taxon } = state;
  const visible = useMemo(() => filterInstitutions(atlas, state), [atlas, sector, status, presentation, autonomy, exports, taxon]);
  // As análises usam os mesmos filtros, mas o táxon restringe espécies, não fornecedores.
  const { metric, off } = state;
  const baseline = useMemo<Scope>(() => ({ suppliers: new Set(filterInstitutions(atlas, { ...state, taxon: null }).keys()), accepts: (a) => !presentation.length || (!!a.presentation && presentation.includes(a.presentation)), taxon }), [atlas, sector, status, presentation, autonomy, exports, taxon]);
  const scope = useMemo<Scope>(() => (off.length ? { ...baseline, suppliers: new Set([...baseline.suppliers].filter((id) => !off.includes(id))) } : baseline), [baseline, off]);
  const fills = useMemo(() => mapFills(atlas, metric, scope, baseline), [atlas, metric, scope, baseline]);
  const nFilters = activeFilterCount(state);

  useEffect(() => { document.documentElement.dataset.theme = theme; document.documentElement.lang = lang === "pt" ? "pt-BR" : "en"; }, [theme, lang]);
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key !== "Escape" || document.querySelector("dialog[open]")) return; if (filters) setFilters(false); else if (selection) patch({ selection: null }); };
    addEventListener("keydown", h);
    return () => removeEventListener("keydown", h);
  }, [filters, selection, patch]);

  return (
    <I18n.Provider value={i18n}>
      <div className="flex h-dvh flex-col">
        <header className="z-[1100] flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line bg-panel px-4 py-2.5">
          <div className="mr-auto min-w-0 lg:mr-0 lg:w-[17rem]"><h1 className="text-lg font-bold leading-tight tracking-tight">Americas Antivenom Atlas</h1><p className="hidden text-xs text-muted sm:block">{t("tagline")}</p></div>
          <div className="order-last w-full lg:order-none lg:w-80"><SearchBox taxa={atlas.taxa} value={taxon} onChange={(x) => patch({ taxon: x })} /></div>
          <div className="flex items-center gap-1.5 lg:ml-auto">
            <div className="flex rounded-lg border border-line p-0.5">{(["map", "analysis", "table"] as const).map((v) => <button key={v} type="button" aria-pressed={view === v} onClick={() => patch({ view: v })} className={`rounded-md px-3 py-1 text-sm ${view === v ? "bg-accent text-on-accent" : "hover:bg-hover"}`}>{t(v)}</button>)}</div>
            <button type="button" className="btn hidden sm:inline-flex" onClick={() => setModal("methodology")}>{t("methodology")}</button>
            <button type="button" className="icon-btn text-xs font-semibold" aria-label={`${t("language")}: ${lang === "pt" ? "English" : "Português"}`} onClick={() => patch({ lang: lang === "pt" ? "en" : "pt" })}>{lang === "pt" ? "EN" : "PT"}</button>
            <button type="button" className="icon-btn" aria-label={t(theme === "dark" ? "toLight" : "toDark")} onClick={() => patch({ theme: theme === "dark" ? "light" : "dark" })}><Icon d={theme === "dark" ? I.sun : I.moon} /></button>
          </div>
        </header>
        <div className="relative flex min-h-0 grow">
          <nav aria-label={t("filters")} className={`sidebar ${filters ? "sidebar-open" : ""}`}>
            <div className="mb-2 flex items-center justify-between lg:hidden"><strong>{t("filters")}</strong><button type="button" className="icon-btn" aria-label={t("close")} onClick={() => setFilters(false)}><Icon d={I.x} /></button></div>
            <Sidebar plain={view !== "map" || metric !== "autonomy"} atlas={atlas} state={state} patch={patch} shown={visible.size} />
            <button type="button" className="link mt-3 text-sm sm:hidden" onClick={() => setModal("methodology")}>{t("methodology")}</button>
          </nav>
          <main className="relative min-w-0 grow">
            {view === "analysis" ? <AnalysisView atlas={atlas} state={state} patch={patch} scope={scope} baseline={baseline} /> : view === "map" ? <MapView atlas={atlas} state={state} visible={visible} fills={fills} onSelect={(s) => patch({ selection: s })} /> : <TableView atlas={atlas} state={state} patch={patch} visible={visible} />}
            {view === "map" && <div className="pointer-events-none absolute left-3 top-3 z-[500] flex flex-col items-start gap-2 *:pointer-events-auto">
              <button type="button" className="btn bg-panel shadow lg:hidden" onClick={() => setFilters(true)}><Icon d={I.filter} size={16} />{t("filters")}{nFilters > 0 && ` (${nFilters})`}</button>
              <label className="flex items-center gap-2 rounded-lg border border-line bg-panel/95 py-1 pl-3 pr-1 text-sm shadow"><span className="hidden sm:inline">{t("colorBy")}</span><select className="field max-w-[60vw] px-2" aria-label={t("colorBy")} value={metric} onChange={(e) => patch({ metric: e.target.value as Metric })}>{METRICS.map((m) => <option key={m} value={m}>{t(`metric_${m}`)}</option>)}</select></label>
              {off.length > 0 && <div role="status" className="flex max-w-[70vw] flex-wrap items-center gap-1.5 rounded-lg border border-warn bg-panel px-3 py-1.5 text-sm shadow">{t("simOn")} <SimulationChips atlas={atlas} state={state} patch={patch} /></div>}
              <div className={selection ? "hidden lg:block" : ""}><MapLegend taxon={taxon} selection={selection} metric={metric} fills={fills} /></div>
            </div>}
            {view !== "map" && <button type="button" className="btn absolute bottom-4 left-4 z-[500] bg-panel shadow lg:hidden" onClick={() => setFilters(true)}><Icon d={I.filter} size={16} />{t("filters")}{nFilters > 0 && ` (${nFilters})`}</button>}
            {state.compare.length > 0 && <div className="absolute inset-x-3 bottom-6 z-[1050] flex justify-center"><CompareTray atlas={atlas} state={state} patch={patch} onOpen={() => setModal("compare")} /></div>}
          </main>
          {selection && <Drawer atlas={atlas} state={state} patch={patch} selection={selection} />}
        </div>
      </div>
      {modal === "methodology" && <Methodology atlas={atlas} onClose={() => setModal(null)} />}
      {modal === "compare" && state.compare.length > 1 && <CompareModal atlas={atlas} ids={state.compare} onClose={() => setModal(null)} />}
    </I18n.Provider>
  );
}
