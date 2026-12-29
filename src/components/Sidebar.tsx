import { useMemo } from "react";
import { institutionCoverage, nativeCountries, taxonGaps, type Atlas } from "../lib/data";
import { useT, type Key } from "../lib/i18n";
import { metricLegend, type Fill } from "../lib/metric";
import { activeFilterCount, clearedFilters, type AppState } from "../lib/state";
import { AUTONOMY, STATUSES } from "../types/schema";
import { PinGlyph, Sp, Toggle } from "./ui";

const CRITICAL = ["Lachesis", "Micrurus", "Bothrops", "Crotalus"];
const flip = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return <fieldset className="mt-5"><legend className="mb-2 text-sm font-semibold">{title}</legend><div className="flex flex-wrap gap-1.5">{children}</div></fieldset>;
}

export function Sidebar({ atlas, state, patch, shown, plain }: { plain: boolean; atlas: Atlas; state: AppState; patch: (p: Partial<AppState>) => void; shown: number }) {
  const { t, lang } = useT();
  const { taxon } = state;
  const summary = useMemo(() => taxon ? {
    native: nativeCountries(atlas, taxon), gaps: taxonGaps(atlas, taxon),
    makers: atlas.institutions.filter((i) => i.operational_status !== "inactive_historical" && institutionCoverage(atlas, i.id, taxon) === "homologous"),
  } : null, [atlas, taxon]);

  return (
    <div>
      <div className="flex min-h-8 items-center justify-between gap-2">
        <p className="text-sm text-muted" aria-live="polite">{t("nInstitutions", { n: shown, total: atlas.institutions.length })}</p>
        {activeFilterCount(state) > 0 && <button type="button" className="link text-sm" onClick={() => patch(clearedFilters)}>{t("clear")}</button>}
      </div>
      {shown === 0 && <p className="mt-2 rounded-lg bg-hover p-3 text-sm">{t("noneMatch")}</p>}

      <Group title={t("bottleneck")}>
        {CRITICAL.map((g) => <Toggle key={g} on={taxon === g} onClick={() => patch({ taxon: taxon === g ? null : g })}><Sp>{g}</Sp></Toggle>)}
      </Group>
      {summary && taxon && (
        <section className="mt-3 rounded-lg bg-hover p-3 text-sm leading-relaxed" aria-live="polite">
          <h3 className="font-semibold">{t("taxonHeading")} <Sp>{taxon}</Sp></h3>
          <p className="mt-1">{t(summary.native.length === 1 ? "taxonSummary1" : "taxonSummary", { n: summary.native.length })} {t("taxonMakers", { n: summary.makers.length })}</p>
          {summary.native.length > 0 && (summary.gaps.length ? <>
            <p className="mt-2">{t("taxonGaps")}</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">{summary.gaps.map((c) => <button key={c.iso3} type="button" className="chip chip-warn" onClick={() => patch({ selection: { type: "country", id: c.iso3 } })}>{lang === "pt" ? c.name_pt : c.name}</button>)}</div>
          </> : <p className="mt-2">{t("taxonNoGaps")}</p>)}
        </section>
      )}

      <fieldset className="mt-5">
        <legend className="text-sm font-semibold">{t("autonomy")}</legend>
        <p className="mb-1.5 text-xs text-muted">{t("autonomyHint")}</p>
        {AUTONOMY.map((a) => {
          const on = state.autonomy.includes(a), n = atlas.countries.filter((c) => c.autonomy_status === a).length;
          return (
            <button key={a} type="button" aria-pressed={on} onClick={() => patch({ autonomy: flip(state.autonomy, a) })}
              className={`flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-sm hover:bg-hover ${on ? "bg-hover font-semibold" : ""} ${state.autonomy.length && !on ? "text-muted" : ""}`}>
              {!plain && <span className={`swatch swatch-${a}`} aria-hidden />}<span className="grow">{t(a)}</span><span className="tabular-nums">{n}</span>
            </button>
          );
        })}
      </fieldset>

      <Group title={t("sector")}>
        {(["public", "private"] as const).map((s) => <Toggle key={s} on={state.sector.includes(s)} onClick={() => patch({ sector: flip(state.sector, s) })}><PinGlyph sector={s} status="active" />{t(s)}</Toggle>)}
      </Group>
      <Group title={t("status")}>
        {STATUSES.map((s) => <Toggle key={s} on={state.status.includes(s)} onClick={() => patch({ status: flip(state.status, s) })}><PinGlyph sector="public" status={s} />{t(s)}</Toggle>)}
      </Group>
      <Group title={t("presentation")}>
        {(["liquid", "lyophilized"] as const).map((s) => <Toggle key={s} on={state.presentation.includes(s)} onClick={() => patch({ presentation: flip(state.presentation, s) })}>{t(s)}</Toggle>)}
      </Group>
      <Group title={t("exports")}>
        {([true, false] as const).map((v) => <Toggle key={String(v)} on={state.exports === v} onClick={() => patch({ exports: state.exports === v ? null : v })}>{t(v ? "yes" : "no")}</Toggle>)}
      </Group>
      <p className="mt-6 border-t border-line pt-3 text-xs leading-relaxed text-muted">{t("notDevice")}</p>
    </div>
  );
}

export function MapLegend({ taxon, selection, metric, fills }: Pick<AppState, "taxon" | "selection" | "metric"> & { fills: Map<string, Fill> }) {
  const { t } = useT();
  const rows: [React.ReactNode, Key][] = metricLegend(metric, fills).map(([cls, key]) => [<span className={`swatch fill-${cls}`} />, key]);
  if (taxon) rows.push([<span className="grid size-6 place-items-center"><span className="pin pin-public pin-active pin-static pin-homologous" /></span>, "homologous"], [<span className="grid size-6 place-items-center"><span className="pin pin-public pin-active pin-static pin-hetero" /></span>, "para"], [<span className="grid size-6 place-items-center"><span className="pin pin-public pin-active pin-static pin-unconfirmed" /></span>, "unconfirmed"], [<span className="mx-1 size-4 rounded-sm border-2 border-ink bg-hover" />, "native"]);
  if (selection) rows.push([<span className="w-6 border-t-[3px] border-route" />, "arcSupply"], [<span className="w-6 border-t-[3px] border-dashed border-route" />, "arcReg"]);
  if (!rows.length) return null;
  return <ul aria-label={t("legend")} className="rounded-lg border border-line bg-panel/95 px-3 py-2 text-xs shadow">{rows.map(([g, k]) => <li key={k} className="flex items-center gap-2 py-0.5"><span className="grid w-6 place-items-center" aria-hidden>{g}</span>{t(k)}</li>)}</ul>;
}
