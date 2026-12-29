import { useMemo, useState, type ReactNode } from "react";
import { TIERS, citedShare, countryCoverage, coverageMatrix, supplierReach, type CountryCoverage, type Reach, type Scope, type Tier } from "../lib/analysis";
import { genusOf, type Atlas, type Coverage } from "../lib/data";
import { useT, type Key } from "../lib/i18n";
import type { AppState } from "../lib/state";
import type { Country } from "../types/schema";
import { SimulationChips, SimulationPicker } from "./Simulation";
import { useTooltip } from "./Tooltip";
import { Sp, Toggle } from "./ui";

interface Props { atlas: Atlas; state: AppState; patch: (p: Partial<AppState>) => void; scope: Scope; baseline: Scope }

const TIER_KEY: Record<Tier, Key> = { pool: "tierPool", cross: "tierCross", genus: "tierGenus", gap: "tierGap" };
const useName = () => { const { lang } = useT(); return (c: Country) => (lang === "pt" ? c.name_pt : c.name); };
const Swatch = ({ tier }: { tier: string }) => <span className={`tier tier-${tier} inline-block size-3 shrink-0 rounded-[3px]`} aria-hidden />;

function Card({ title, lead, children }: { title: string; lead: ReactNode; children: ReactNode }) {
  return <section className="min-w-0"><h2 className="text-lg font-semibold leading-snug">{title}</h2><p className="mb-4 mt-1 max-w-[68ch] text-sm leading-relaxed text-muted">{lead}</p>{children}</section>;
}

function CoverageChart({ rows, before, patch }: { rows: CountryCoverage[]; before: Map<string, CountryCoverage>; patch: Props["patch"] }) {
  const { t } = useT(), name = useName(), { bind, node, hide } = useTooltip();
  const pct = (n: number | null) => (n === null ? "–" : `${Math.round(n * 100)}%`);
  const simulated = rows.some((r) => citedShare(before.get(r.country.iso3)!) !== citedShare(r));
  const lost = (r: CountryCoverage) => !r.suppliers.length && !!before.get(r.country.iso3)!.suppliers.length;
  // Três motivos diferentes para não haver fornecedor: a simulação, o filtro ou falta de fonte.
  const why = (r: CountryCoverage, short?: boolean): Key => (lost(r) ? (short ? "lostShort" : "lostSupplier") : r.country.supplied_by_institution_ids.length ? "filteredOut" : short ? "unknownShort" : "noSupplierKnown");
  const tip = (r: CountryCoverage) => <>
    <strong className="block">{name(r.country)}</strong>
    {r.suppliers.length ? <>
      <ul className="mt-1 space-y-0.5">{TIERS.map((k) => <li key={k} className="flex items-baseline gap-2"><Swatch tier={k} /><b className="w-6 text-right tabular-nums">{r.species[k].length}</b><span className="text-muted">{t(TIER_KEY[k])}</span></li>)}</ul>
      {r.species.gap.length > 0 && <p className="mt-1.5 text-xs">{t("gapGenera")} <Sp>{[...new Set(r.species.gap.map(genusOf))].join(", ")}</Sp></p>}
    </> : <p className="mt-1">{t(why(r))}</p>}
  </>;
  return <>
    <ul className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">{TIERS.map((k) => <li key={k} className="flex items-center gap-1.5"><Swatch tier={k} />{t(TIER_KEY[k])}</li>)}{simulated && <li className="flex items-center gap-1.5"><span className="h-3.5 w-[3px] rounded bg-ink" aria-hidden />{t("beforeSim")}</li>}</ul>
    <div className="cov-row text-xs text-muted" aria-hidden><span /><span className="flex justify-between"><span>0%</span><span>50%</span><span>100%</span></span><span className="text-right">{t("citedShort")}</span></div>
    <ul>{rows.map((r) => {
      const was = before.get(r.country.iso3)!, share = citedShare(r), old = citedShare(was), changed = old !== share;
      const summary = r.suppliers.length ? TIERS.map((k) => `${t(TIER_KEY[k])}: ${r.species[k].length}`).join("; ") : t(why(r));
      return (
        <li key={r.country.iso3}>
          <button type="button" className="cov-row w-full rounded py-1 text-left text-sm hover:bg-hover" aria-label={`${name(r.country)}. ${t("nSpecies", { n: r.total })}. ${summary}`} {...bind(tip(r))} onClick={() => { hide(); patch({ selection: { type: "country", id: r.country.iso3 } }); }}>
            <span className={`truncate ${changed ? "font-semibold" : ""}`}>{name(r.country)} <span className="font-normal text-muted">{r.total}</span></span>
            <span className="cov-plot">
              {r.suppliers.length ? TIERS.map((k) => r.species[k].length > 0 && <span key={k} className={`tier tier-${k}`} style={{ flexGrow: r.species[k].length }} />)
                : <span className={`cov-none ${lost(r) ? "cov-lost" : ""}`}>{t(why(r, true))}</span>}
              {changed && old !== null && share !== null && <span className="cov-before" style={{ left: `${old * 100}%` }} />}
            </span>
            <span className={`text-right tabular-nums ${changed ? "font-semibold" : ""}`}>{pct(share)}</span>
          </button>
        </li>
      );
    })}</ul>
    <details className="mt-3 text-sm"><summary>{t("asTable")}</summary><div className="overflow-x-auto"><table className="mt-2 w-full min-w-[34rem] border-collapse">
      <thead><tr className="border-b border-line text-left"><th className="py-1.5 pr-3 font-semibold">{t("country")}</th>{TIERS.map((k) => <th key={k} className="px-2 py-1.5 text-right font-semibold">{t(TIER_KEY[k])}</th>)}<th className="px-2 py-1.5 text-right font-semibold">{t("species")}</th></tr></thead>
      <tbody>{rows.map((r) => <tr key={r.country.iso3} className="border-b border-line"><td className="py-1.5 pr-3">{name(r.country)}</td>{TIERS.map((k) => <td key={k} className="px-2 text-right tabular-nums">{r.suppliers.length ? r.species[k].length : "–"}</td>)}<td className="px-2 text-right tabular-nums">{r.total}</td></tr>)}</tbody>
    </table></div></details>
    {node}
  </>;
}

function ReachChart({ rows, patch, off }: { rows: Reach[]; patch: Props["patch"]; off: string[] }) {
  const { t } = useT(), name = useName(), { bind, node, hide } = useTooltip();
  const max = Math.max(1, ...rows.map((r) => r.sole.length + r.shared.length));
  const names = (l: Country[]) => l.map(name).join(", ");
  return <>
    <ul className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-sm"><li className="flex items-center gap-1.5"><Swatch tier="gap" />{t("soleSupplier")}</li><li className="flex items-center gap-1.5"><Swatch tier="bar" />{t("sharedSupplier")}</li></ul>
    <ul>{rows.map((r) => {
      const n = r.sole.length + r.shared.length;
      return (
        <li key={r.institution.id}>
          <button type="button" className="reach-row w-full rounded py-1.5 text-left text-sm hover:bg-hover" aria-label={`${r.institution.short_name}. ${t("soleSupplier")}: ${names(r.sole) || t("none")}. ${t("sharedSupplier")}: ${names(r.shared) || t("none")}. ${t("simStop")}`}
            {...bind(<><strong className="block">{r.institution.short_name}</strong>{r.sole.length > 0 && <p className="mt-1"><b>{r.sole.length}</b> <span className="text-muted">{t("soleSupplier")}:</span> {names(r.sole)}</p>}{r.shared.length > 0 && <p className="mt-1"><b>{r.shared.length}</b> <span className="text-muted">{t("sharedSupplier")}:</span> {names(r.shared)}</p>}<p className="mt-1.5 text-xs text-muted">{t("simStop")}</p></>)}
            onClick={() => { hide(); patch({ off: [...off, r.institution.id] }); }}>
            <span className="truncate">{r.institution.short_name}</span>
            <span className="flex items-center gap-2"><span className="cov-plot reach-plot" style={{ width: `${(n / max) * 88}%` }}>{r.sole.length > 0 && <span className="tier tier-gap" style={{ flexGrow: r.sole.length }} />}{r.shared.length > 0 && <span className="tier tier-bar" style={{ flexGrow: r.shared.length }} />}</span><span className="tabular-nums">{n}</span></span>
          </button>
        </li>
      );
    })}</ul>
    {!rows.length && <p className="text-sm text-muted">{t("noneMatch")}</p>}
    {node}
  </>;
}

const CELL: Record<Coverage, string> = { homologous: "cell-pool", independent_evidence: "cell-indep", manufacturer_claim: "cell-claim", unconfirmed: "" };

function Matrix({ atlas, state, patch, scope }: Omit<Props, "baseline">) {
  const { t } = useT(), { bind, node } = useTooltip();
  const genera = useMemo(() => { const n = new Map<string, number>(); atlas.countries.forEach((c) => c.medically_important_species.forEach((s) => n.set(genusOf(s), (n.get(genusOf(s)) ?? 0) + 1))); return [...n].sort((a, b) => b[1] - a[1]).map(([g]) => g); }, [atlas]);
  const [pick, setPick] = useState("Bothrops");
  const genus = state.taxon ? genusOf(state.taxon) : pick, focus = state.taxon?.includes(" ") ? state.taxon : null;
  const { makers, rows } = useMemo(() => coverageMatrix(atlas, genus, { ...scope, taxon: null }), [atlas, genus, scope]);
  const cited = rows.filter((r) => r.cells.some((c) => c && c !== "unconfirmed")), uncited = rows.filter((r) => !cited.includes(r));
  const choose = (g: string) => (state.taxon ? patch({ taxon: g }) : setPick(g));
  return (
    <Card title={t("matrixTitle")} lead={t("matrixLead")}>
      <div className="mb-3 flex flex-wrap items-center gap-1.5">
        {genera.slice(0, 5).map((g) => <Toggle key={g} on={genus === g} onClick={() => choose(g)}><Sp>{g}</Sp></Toggle>)}
        <select className="field px-2" aria-label={t("otherGenera")} value={genera.indexOf(genus) >= 5 ? genus : ""} onChange={(e) => choose(e.target.value)}><option value="" disabled>{t("otherGenera")}</option>{genera.slice(5).sort().map((g) => <option key={g}>{g}</option>)}</select>
      </div>
      <ul className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">{(["homologous", "independent_evidence", "manufacturer_claim"] as const).map((k) => <li key={k} className="flex items-center gap-1.5"><span className={`cell ${CELL[k]}`} aria-hidden />{t(k)}</li>)}</ul>
      {cited.length ? <div className="overflow-x-auto"><table className="matrix text-sm">
        <thead><tr><th scope="col" className="align-bottom">{t("speciesOne")}</th><th scope="col" className="align-bottom text-right">{t("countries")}</th>{makers.map((i) => <th key={i.id} scope="col" className="matrix-head"><button type="button" className="hover:underline" onClick={() => patch({ selection: { type: "institution", id: i.id } })}>{i.short_name}</button></th>)}</tr></thead>
        <tbody>{cited.map((r) => <tr key={r.species} className={focus === r.species ? "bg-hover font-semibold" : ""}><th scope="row"><button type="button" className="text-left hover:underline" onClick={() => patch({ taxon: r.species, view: "map" })}><Sp>{r.species}</Sp></button></th><td className="pr-2 text-right tabular-nums">{r.countries}</td>
          {r.cells.map((c, k) => <td key={makers[k].id} className="matrix-cell" {...bind(<><strong className="block">{t(c && c !== "unconfirmed" ? c : "notCited")}</strong><Sp>{r.species}</Sp><span className="block text-muted">{makers[k].short_name}</span></>)}>{c && c !== "unconfirmed" ? <><span className={`cell ${CELL[c]}`} aria-hidden /><span className="sr-only">{t(c)}</span></> : <span className="sr-only">{t("notCited")}</span>}</td>)}</tr>)}</tbody>
      </table></div> : <p className="text-sm">{t("matrixEmpty")}</p>}
      {uncited.length > 0 && <div className="mt-4 text-sm"><p className="mb-1.5">{t("uncited", { n: uncited.length })}</p><ul className="flex flex-wrap gap-1.5">{uncited.map((r) => <li key={r.species} className="chip"><Sp>{r.species}</Sp></li>)}</ul></div>}
      {node}
    </Card>
  );
}

export function AnalysisView({ atlas, state, patch, scope, baseline }: Props) {
  const { t } = useT(), name = useName();
  // A camada de autonomia não reage à simulação: ao simular, o mapa passa a mostrar a cobertura.
  const simulate = (p: Partial<AppState>) => patch(p.off?.length && state.metric === "autonomy" ? { ...p, metric: "cited" } : p);
  const countries = useMemo(() => atlas.countries.filter((c) => c.medically_important_species.length && (!state.autonomy.length || state.autonomy.includes(c.autonomy_status))), [atlas, state.autonomy]);
  const before = useMemo(() => new Map(countries.map((c) => [c.iso3, countryCoverage(atlas, c, baseline)])), [atlas, countries, baseline]);
  const rows = useMemo(() => {
    const share = (r: CountryCoverage) => citedShare(r) ?? (before.get(r.country.iso3)!.suppliers.length ? -1 : 2);
    return countries.map((c) => countryCoverage(atlas, c, scope)).filter((r) => r.total).sort((a, b) => share(a) - share(b) || b.total - a.total);
  }, [atlas, countries, scope, before]);
  const reach = useMemo(() => supplierReach(atlas, scope, new Set(countries.map((c) => c.iso3))), [atlas, scope, countries]);
  const lost = rows.filter((r) => !r.suppliers.length && before.get(r.country.iso3)!.suppliers.length), fell = rows.filter((r) => r.suppliers.length && citedShare(r)! < citedShare(before.get(r.country.iso3)!)!);
  const known = rows.filter((r) => r.suppliers.length), half = known.filter((r) => citedShare(r)! < 0.5);
  return (
    <div className="@container relative h-full overflow-y-auto px-5 py-5">
      <div className="mx-auto max-w-6xl">
        <section aria-live="polite" className="rounded-xl bg-hover px-4 py-3">
          <div className="flex flex-wrap items-center gap-2"><h2 className="mr-1 font-semibold">{t("simTitle")}</h2><SimulationChips atlas={atlas} state={state} patch={patch} /><SimulationPicker atlas={atlas} state={state} patch={simulate} label={t("simTitle")} />{state.off.length > 0 && <button type="button" className="link text-sm" onClick={() => patch({ off: [] })}>{t("simEnd")}</button>}</div>
          <p className="mt-1.5 max-w-[80ch] text-sm leading-relaxed">{!state.off.length ? t("simHint") : <>
            {lost.length ? <><strong>{t(lost.length === 1 ? "simLost1" : "simLost", { n: lost.length })}</strong> {lost.map((r) => name(r.country)).join(", ")}. </> : `${t("simNoLoss")} `}
            {fell.length > 0 && <>{t("simFell")} {fell.map((r) => name(r.country)).join(", ")}.</>}</>}</p>
        </section>
        <div className="mt-7 grid gap-x-10 gap-y-9 @4xl:grid-cols-[3fr_2fr]">
          <Card title={t("covTitle", { n: half.length, total: known.length })} lead={t("covLead")}>{rows.length ? <CoverageChart rows={rows} before={before} patch={patch} /> : <p className="text-sm">{t("covEmpty")}</p>}</Card>
          <Card title={t("reachTitle")} lead={t("reachLead")}><ReachChart rows={reach} patch={simulate} off={state.off} /></Card>
        </div>
        <div className="mb-10 mt-9 border-t border-line pt-7"><Matrix atlas={atlas} state={state} patch={patch} scope={scope} /></div>
      </div>
    </div>
  );
}
