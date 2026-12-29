import { useEffect, useRef, useState, type ReactNode } from "react";
import { completeness, foreignSuppliers, matchesTaxon, productCoverage, type Atlas } from "../lib/data";
import { useT } from "../lib/i18n";
import { MAX_COMPARE, type AppState, type Selection } from "../lib/state";
import type { Antivenom, Country, Institution } from "../types/schema";
import { ExtLink, I, Icon, PinGlyph, Sp } from "./ui";

interface Props { atlas: Atlas; state: AppState; patch: (p: Partial<AppState>) => void }

const host = (u: string) => new URL(u).hostname.replace(/^www\./, "");
const Row = ({ k, children }: { k: string; children: ReactNode }) => <div className="grid grid-cols-[8.5rem_1fr] gap-2 py-1"><dt className="text-muted">{k}</dt><dd>{children}</dd></div>;
const H = ({ children }: { children: ReactNode }) => <h3 className="mb-2 mt-6 text-sm font-semibold">{children}</h3>;

function Completeness({ r }: { r: Institution | Antivenom }) {
  const { t } = useT(), { filled, total } = completeness(r);
  return <div className="flex items-center gap-2 text-xs text-muted"><span className="flex gap-0.5" aria-hidden>{Array.from({ length: total }, (_, i) => <span key={i} className={`h-2 w-2 rounded-[2px] ${i < filled ? "bg-accent" : "bg-line"}`} />)}</span>{t("completeness", { a: filled, b: total })}</div>;
}

function Sources({ urls, verified }: { urls: string[]; verified: string }) {
  const { t, lang } = useT();
  return (
    <details className="mt-5 border-t border-line pt-3 text-sm">
      <summary className="cursor-pointer">{t("sources")} ({urls.length}) <span className="text-muted">· {t("verifiedOn")} {new Date(verified + "T12:00:00").toLocaleDateString(lang === "pt" ? "pt-BR" : "en-GB")}</span></summary>
      <ol className="mt-2 list-decimal space-y-1 pl-5">{urls.map((u) => <li key={u}><ExtLink href={u} className="link break-all">{host(u)}{new URL(u).pathname.length > 1 ? "/…/" + decodeURIComponent(u.split("/").filter(Boolean).pop()!).slice(0, 48) : ""}</ExtLink></li>)}</ol>
    </details>
  );
}

function SpeciesList({ items, taxon, limit = 8 }: { items: { species: string; badge?: ReactNode }[]; taxon: string | null; limit?: number }) {
  const { t } = useT(), [all, setAll] = useState(false);
  // O que foi buscado aparece primeiro, mesmo com a lista recolhida.
  const sorted = taxon ? [...items].sort((a, b) => Number(matchesTaxon(b.species, taxon)) - Number(matchesTaxon(a.species, taxon))) : items;
  return <>
    <ul className="text-sm">{(all ? sorted : sorted.slice(0, limit)).map((i) => <li key={i.species} className="flex flex-wrap items-baseline justify-between gap-x-3 py-0.5"><Sp>{taxon && matchesTaxon(i.species, taxon) ? <mark>{i.species}</mark> : i.species}</Sp>{i.badge}</li>)}</ul>
    {items.length > limit && <button type="button" className="link mt-1 text-sm" onClick={() => setAll(!all)}>{all ? t("showLess") : t("showAll", { n: items.length })}</button>}
  </>;
}

function ProductCard({ a, atlas, state, patch }: { a: Antivenom } & Props) {
  const { t, lang } = useT();
  const inCmp = state.compare.includes(a.id), full = state.compare.length >= MAX_COMPARE;
  const nf = <span className="text-muted">{t("notFound")}</span>;
  return (
    <details open={!!state.taxon && !!productCoverage(a, state.taxon)} className="card">
      <summary className="cursor-pointer px-3 py-2.5 font-medium">{a.commercial_name}<span className="mt-0.5 block text-xs font-normal text-muted">{a.target_genera.join(", ")}{a.presentation ? ` · ${t(a.presentation)}` : ""}</span></summary>
      <div className="border-t border-line px-3 py-3 text-sm">
        <h4 className="font-semibold">{t("pool")}</h4>
        {a.immunizing_pool.length ? <SpeciesList items={a.immunizing_pool.map((species) => ({ species }))} taxon={state.taxon} /> : <p>{nf}</p>}
        <p className="mt-1 text-xs text-muted">{t("poolBasis")}: {t(a.pool_basis)}</p>
        <h4 className="mt-3 font-semibold">{t("para")}</h4>
        {a.paraspecific_coverage.length ? <SpeciesList items={a.paraspecific_coverage.map((p) => ({ species: p.species, badge: <span className={`text-xs ${p.evidence_level === "independent_evidence" ? "text-accent" : "text-muted"}`}>{t(p.evidence_level)}</span> }))} taxon={state.taxon} limit={5} /> : <p className="text-muted">{t("paraNone")}</p>}
        <dl className="mt-3 border-t border-line pt-2">
          <Row k={t("format")}>{a.antibody_format ?? nf}</Row>
          <Row k={t("host")}>{a.host_animal ? t(a.host_animal) : nf}</Row>
          <Row k={t("presentation")}>{a.presentation ? t(a.presentation) : nf}</Row>
          <Row k={t("cold")}>{a.cold_chain_required === null ? nf : t(a.cold_chain_required ? "coldYes" : "coldNo")}</Row>
          <Row k={t("registeredIn")}>{a.registered_countries_iso3.length ? a.registered_countries_iso3.map((c) => atlas.country.get(c)![lang === "pt" ? "name_pt" : "name"]).join(", ") : nf}</Row>
        </dl>
        {a.notes && <p className="mt-2">{a.notes[lang]}</p>}
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          {a.package_insert_url ? <ExtLink href={a.package_insert_url}>{t("insert")}</ExtLink> : <span className="inline-flex items-center gap-1.5 text-warn"><Icon d={I.alert} size={15} />{t("noInsert")}</span>}
          {a.who_profile_url && <ExtLink href={a.who_profile_url}>{t("who")}</ExtLink>}
          <button type="button" className={`btn ml-auto ${inCmp ? "btn-on" : ""}`} aria-pressed={inCmp} disabled={!inCmp && full} title={!inCmp && full ? t("full") : undefined}
            onClick={() => patch({ compare: inCmp ? state.compare.filter((x) => x !== a.id) : [...state.compare, a.id] })}>{t(inCmp ? "comparing" : "compare")}</button>
        </div>
        <div className="mt-3"><Completeness r={a} /></div>
        <Sources urls={a.source_urls} verified={a.last_verified} />
      </div>
    </details>
  );
}

function InstitutionPanel({ i, ...p }: { i: Institution } & Props) {
  const { t, lang } = useT();
  const taxon = p.state.taxon;
  const products = [...p.atlas.productsOf.get(i.id)!].sort((a, b) => (taxon ? Number(!!productCoverage(b, taxon)) - Number(!!productCoverage(a, taxon)) : 0)), nf = <span className="text-muted">{t("notFound")}</span>;
  return <>
    <div className="flex items-start gap-2.5"><span className="mt-1"><PinGlyph sector={i.sector} status={i.operational_status} /></span><div><h2 tabIndex={-1} className="text-xl font-semibold leading-snug outline-none">{i.name}</h2><p className="text-sm text-muted">{i.city}, {p.atlas.country.get(i.country_iso3)?.[lang === "pt" ? "name_pt" : "name"] ?? (lang === "pt" ? "Reino Unido" : "United Kingdom")}{i.outside_americas ? ` · ${t("outside")}` : ""}</p></div></div>
    {i.regulatory_alert && <div role="alert" className="mt-4 rounded-lg border border-warn bg-warn-soft p-3 text-sm"><strong className="flex items-center gap-1.5 text-warn"><Icon d={I.alert} size={16} />{t("alert")}</strong><p className="mt-1">{i.regulatory_alert[lang]}</p><ExtLink href={i.regulatory_alert.url}>{t("readAlert")}</ExtLink></div>}
    <p className="mt-4 leading-relaxed">{i.notes[lang]}</p>
    <dl className="mt-4 text-sm">
      <Row k={t("sector")}>{t(i.sector)}</Row>
      <Row k={t("status")}>{t(i.operational_status)}{i.status_evidence_year && <span className="text-muted"> ({t("statusEvidence", { y: i.status_evidence_year })})</span>}</Row>
      <Row k={t("founded")}>{i.founded_year ?? nf}</Row>
      <Row k={t("relapa")}>{t(i.relapa_member ? "yes" : "no")}</Row>
      <Row k={t("website")}>{i.website_url ? <ExtLink href={i.website_url}>{host(i.website_url)}</ExtLink> : nf}</Row>
      {i.coordinates_precision === "city" && <Row k={t("city")}>{t("approx")}</Row>}
    </dl>
    <H>{t("suppliesTo")}</H>
    {i.supply_links.length ? <ul className="text-sm">{i.supply_links.map((l) => {
      const c = p.atlas.country.get(l.iso3)!;
      return <li key={l.iso3} className="flex items-baseline justify-between gap-3 border-b border-line py-1.5 last:border-0"><span><button type="button" className="link text-left" onClick={() => p.patch({ selection: { type: "country", id: l.iso3 } })}>{lang === "pt" ? c.name_pt : c.name}</button>{l.antivenom_ids && <span className="block text-xs text-muted">{l.antivenom_ids.map((a) => p.atlas.antivenom.get(a)!.commercial_name).join(", ")}</span>}</span><ExtLink href={l.source_url} className="shrink-0 text-right text-xs text-muted underline decoration-dotted underline-offset-2">{t(l.basis)}, {l.year ?? t("undated")}</ExtLink></li>;
    })}</ul> : <p className="text-sm text-muted">{t("noRoutes")}</p>}
    <H>{t(i.operational_status === "inactive_historical" ? "productsHistorical" : "products")} ({products.length})</H>
    {products.length ? <div className="space-y-2">{products.map((a) => <ProductCard key={a.id + (p.state.taxon ?? "")} a={a} {...p} />)}</div> : <p className="text-sm text-muted">{t("noProducts")}</p>}
    <div className="mt-5"><Completeness r={i} /></div>
    <Sources urls={i.source_urls} verified={i.last_verified} />
  </>;
}

function SupplierList({ list, atlas, iso3, patch }: { list: Institution[]; iso3: string } & Omit<Props, "state">) {
  const { t, lang } = useT();
  if (!list.length) return <p className="text-sm text-muted">{t("none")}</p>;
  return <ul className="space-y-1.5">{list.map((i) => {
    const l = i.supply_links.find((x) => x.iso3 === iso3), c = atlas.country.get(i.country_iso3);
    return <li key={i.id}><button type="button" className="card flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm hover:bg-hover" onClick={() => patch({ selection: { type: "institution", id: i.id } })}>
      <PinGlyph sector={i.sector} status={i.operational_status} /><span className="grow"><span className="font-medium">{i.short_name}</span><span className="block text-xs text-muted">{c ? (lang === "pt" ? c.name_pt : c.name) : t("outside")} · {l ? `${t(l.basis)}, ${l.year ?? t("undated")}` : t(i.operational_status)}</span></span></button></li>;
  })}</ul>;
}

function CountryPanel({ c, ...p }: { c: Country } & Props) {
  const { t, lang } = useT();
  const local = p.atlas.institutions.filter((i) => i.country_iso3 === c.iso3), foreign = foreignSuppliers(p.atlas, c), dep = c.autonomy_status === "import_dependent";
  return <>
    <h2 tabIndex={-1} className="text-xl font-semibold leading-snug outline-none">{lang === "pt" ? c.name_pt : c.name}</h2>
    <p className="mt-1.5 flex items-center gap-2 text-sm"><span className={`swatch swatch-${c.autonomy_status}`} aria-hidden />{t(c.autonomy_status)}</p>
    <p className="mt-4 leading-relaxed">{c.epidemiological_note[lang]}</p>
    {dep && foreign.length < 2 && <p className="mt-3 flex gap-2 rounded-lg border border-warn bg-warn-soft p-3 text-sm"><span className="mt-0.5 shrink-0 text-warn"><Icon d={I.alert} size={16} /></span>{t(foreign.length ? "spof" : "unknownSupplier")}</p>}
    {c.medically_important_species.length > 0 && <>
      <H>{t("genera")}</H>
      <div className="flex flex-wrap gap-1.5">{c.medically_important_genera.map((g) => <button key={g} type="button" className="chip" onClick={() => p.patch({ taxon: g })}><Sp>{g}</Sp></button>)}</div>
      <details className="mt-2 text-sm"><summary className="cursor-pointer">{t(c.medically_important_species.length === 1 ? "speciesListed1" : "speciesListed", { n: c.medically_important_species.length })}</summary><ul className="mt-1 columns-2 gap-4">{c.medically_important_species.map((s) => <li key={s} className="break-inside-avoid py-0.5"><button type="button" className="text-left hover:underline" onClick={() => p.patch({ taxon: s })}><Sp>{s}</Sp></button></li>)}</ul></details>
      {local.length > 0 && <><H>{t("localProducers")}</H><SupplierList list={local} iso3={c.iso3} atlas={p.atlas} patch={p.patch} /></>}
      <H>{t("foreign")}</H><SupplierList list={foreign} iso3={c.iso3} atlas={p.atlas} patch={p.patch} />
    </>}
    <Sources urls={c.source_urls} verified={c.last_verified} />
  </>;
}

export function Drawer({ selection, ...p }: { selection: NonNullable<Selection> } & Props) {
  const { t } = useT(), ref = useRef<HTMLElement>(null);
  useEffect(() => { ref.current!.scrollTop = 0; ref.current!.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true }); }, [selection.id]);
  const i = selection.type === "institution" ? p.atlas.institution.get(selection.id)! : null;
  return (
    <aside ref={ref} aria-label={i ? t("institution") : t("country")} className="drawer">
      <button type="button" className="icon-btn sticky top-0 z-10 float-right -mr-2 -mt-1 bg-panel" onClick={() => p.patch({ selection: null })} aria-label={t("close")}><Icon d={I.x} /></button>
      {i ? <InstitutionPanel key={i.id} i={i} {...p} /> : <CountryPanel key={selection.id} c={p.atlas.country.get(selection.id)!} {...p} />}
    </aside>
  );
}
