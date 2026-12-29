import type { ReactNode } from "react";
import type { Atlas } from "../lib/data";
import { useT } from "../lib/i18n";
import { MAX_COMPARE, type AppState } from "../lib/state";
import type { Antivenom } from "../types/schema";
import { I, Icon, Modal, Sp, Status } from "./ui";

export function CompareTray({ atlas, state, patch, onOpen }: { atlas: Atlas; state: AppState; patch: (p: Partial<AppState>) => void; onOpen: () => void }) {
  const { t } = useT();
  return (
    <div role="region" aria-label={t("compareTitle")} className="flex flex-wrap items-center gap-2 rounded-xl border border-line bg-panel px-3 py-2 text-sm shadow-xl">
      <span className="text-muted">{t("compareTray", { n: state.compare.length })}</span>
      {state.compare.map((id) => { const a = atlas.antivenom.get(id)!; return <span key={id} className="chip">{a.commercial_name}<button type="button" className="-mr-1 ml-1 grid size-5 place-items-center rounded hover:bg-line" aria-label={t("remove", { x: a.commercial_name })} onClick={() => patch({ compare: state.compare.filter((x) => x !== id) })}><Icon d={I.x} size={12} /></button></span>; })}
      <button type="button" className="btn" onClick={() => patch({ compare: [] })}>{t("clearAll")}</button>
      <button type="button" className="btn btn-on" disabled={state.compare.length < 2} title={state.compare.length < 2 ? t("compareHint") : undefined} onClick={onOpen}>{t("compare")}</button>
    </div>
  );
}

export function CompareModal({ atlas, ids, onClose }: { atlas: Atlas; ids: string[]; onClose: () => void }) {
  const { t, lang } = useT();
  const list = ids.slice(0, MAX_COMPARE).map((id) => atlas.antivenom.get(id)!);
  const nf = <span className="text-muted">{t("notFound")}</span>;
  const count = (s: string) => list.filter((a) => a.immunizing_pool.includes(s)).length;
  const species = [...new Set(list.flatMap((a) => a.immunizing_pool))].sort((a, b) => count(b) - count(a) || a.localeCompare(b));
  const rows: [string, (a: Antivenom) => ReactNode][] = [
    [t("manufacturer"), (a) => { const i = atlas.institution.get(a.institution_id)!; return <>{i.short_name}<span className="block text-xs text-muted"><Status i={i} /></span></>; }],
    [t("format"), (a) => a.antibody_format ?? nf], [t("host"), (a) => (a.host_animal ? t(a.host_animal) : nf)], [t("presentation"), (a) => (a.presentation ? t(a.presentation) : nf)],
    [t("cold"), (a) => (a.cold_chain_required === null ? nf : t(a.cold_chain_required ? "coldYes" : "coldNo"))],
    [t("registeredIn"), (a) => a.registered_countries_iso3.map((c) => atlas.country.get(c)![lang === "pt" ? "name_pt" : "name"]).join(", ") || nf],
  ];
  return (
    <Modal title={t("compareTitle")} onClose={onClose} wide>
      <table className="w-full min-w-[36rem] table-fixed border-collapse text-sm">
        <thead><tr><td className="w-44" />{list.map((a) => <th key={a.id} scope="col" className="px-3 pb-3 text-left align-bottom text-base font-semibold">{a.commercial_name}</th>)}</tr></thead>
        <tbody>
          {rows.map(([k, f]) => <tr key={k} className="border-t border-line"><th scope="row" className="py-2 pr-3 text-left align-top font-normal text-muted">{k}</th>{list.map((a) => <td key={a.id} className="px-3 py-2 align-top">{f(a)}</td>)}</tr>)}
          <tr><th scope="colgroup" colSpan={list.length + 1} className="pb-1 pt-6 text-left font-semibold">{t("pool")}</th></tr>
          {list.some((a) => !a.immunizing_pool.length) && <tr className="border-t border-line"><td />{list.map((a) => <td key={a.id} className="px-3 py-2">{a.immunizing_pool.length ? "" : nf}</td>)}</tr>}
          {species.map((s) => { const n = count(s); return <tr key={s} className="border-t border-line"><th scope="row" className="py-1.5 pr-3 text-left font-normal"><Sp>{s}</Sp></th>{list.map((a) => { const has = a.immunizing_pool.includes(s); return <td key={a.id} className={`px-3 py-1.5 ${has ? (n === list.length ? "bg-common" : n === 1 ? "bg-exclusive" : "") : "text-muted"}`}>{has ? t(n === list.length ? "shared" : n === 1 ? "exclusive" : "sharedSome") : "–"}</td>; })}</tr>; })}
        </tbody>
      </table>
    </Modal>
  );
}
