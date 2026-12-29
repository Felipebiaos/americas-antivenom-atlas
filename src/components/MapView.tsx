import * as L from "leaflet";
import { MarkerClusterGroup } from "leaflet.markercluster";
import { useEffect, useMemo, useRef } from "react";
import { nativeCountries, type Atlas, type Coverage } from "../lib/data";
import { anchors, arc, mainlandBounds } from "../lib/geometry";
import { useT } from "../lib/i18n";
import type { AppState, Selection } from "../lib/state";
import type { Autonomy, Institution } from "../types/schema";

const FILL: Record<"light" | "dark", Record<Autonomy, string>> = {
  light: { producer_exporter: "#1d6f72", producer_partial: "#8fc0b4", import_dependent: "#e08a3c", no_medically_important_snakes: "#c3c8c4" },
  dark: { producer_exporter: "#2f9a99", producer_partial: "#5d8f86", import_dependent: "#d97f34", no_medically_important_snakes: "#4b5452" },
};
const ATTR = '<a href="https://www.naturalearthdata.com/">Natural Earth</a>';

/** Ajustes manuais do nome: longe dos marcadores da capital, ou só com mais zoom em países estreitos. */
const LABEL_AT: Record<string, [number, number]> = { ARG: [-41, -67.5], MEX: [26.3, -104], COL: [2.2, -72], ECU: [-0.6, -77.6], USA: [39.5, -100], CAN: [58, -106], CRI: [10.6, -84.4] };
const LABEL_WIDTH: Record<string, number> = { CHL: 2.6, PAN: 1.5, CRI: 2.2 };

interface Props {
  atlas: Atlas; state: AppState; visible: Map<string, Coverage | null>;
  onSelect: (s: Selection) => void;
}

function label(title: string, sub: string) {
  const el = document.createElement("div"), b = document.createElement("strong"), s = document.createElement("span");
  b.textContent = title; s.textContent = sub; el.append(b, s);
  return el;
}

function markerIcon(i: Institution, coverage: Coverage | null, selected: boolean) {
  const cls = ["pin", `pin-${i.sector}`, `pin-${i.operational_status}`, coverage && (coverage === "homologous" ? "pin-homologous" : coverage === "unconfirmed" ? "pin-unconfirmed" : "pin-hetero"), selected && "pin-selected"].filter(Boolean).join(" ");
  return L.divIcon({ className: "pin-wrap", iconSize: [28, 28], html: `<span class="${cls}"></span>` });
}

export function MapView({ atlas, state, visible, onSelect }: Props) {
  const { t, lang } = useT();
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map>(null);
  const routes = useRef<L.LayerGroup>(null);
  const select = useRef(onSelect);
  select.current = onSelect;
  const at = useMemo(() => anchors(atlas.geo), [atlas]), spans = useMemo(() => mainlandBounds(atlas.geo), [atlas]);
  const { theme, taxon, autonomy, selection } = state;

  useEffect(() => {
    const m = L.map(box.current!, { center: [8, -75], zoom: 3, minZoom: 2, maxZoom: 8, zoomControl: false, maxBounds: [[-75, -215], [88, 35]], maxBoundsViscosity: 0.7, zoomSnap: 0.25 });
    L.control.zoom({ position: "bottomright" }).addTo(m);
    m.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
    m.createPane("labels").style.zIndex = "450"; m.getPane("labels")!.style.pointerEvents = "none";
    m.createPane("routes").style.zIndex = "460"; m.getPane("routes")!.style.pointerEvents = "none";
    m.fitBounds([[-54, -122], [54, -36]], { animate: false });
    map.current = m;
    routes.current = L.layerGroup().addTo(m);
    m.on("click", () => select.current(null));
    const ro = new ResizeObserver(() => m.invalidateSize({ animate: false }));
    ro.observe(box.current!);
    return () => { ro.disconnect(); m.remove(); map.current = null; };
  }, []);

  // Terra neutra fora das Américas. Sem tiles externos: nada depende de chave de API nem de rede.
  useEffect(() => {
    const layer = L.geoJSON(atlas.context, { interactive: false, attribution: ATTR, style: { className: "context-land" } }).addTo(map.current!);
    layer.bringToBack();
    return () => { layer.remove(); };
  }, [atlas]);

  // Nomes dos países, só quando cabem dentro do território no zoom atual.
  useEffect(() => {
    const m = map.current!, g = L.layerGroup().addTo(m);
    const draw = () => {
      g.clearLayers();
      for (const f of atlas.geo.features) {
        const c = atlas.country.get(f.properties.iso3)!, name = lang === "pt" ? c.name_pt : c.name;
        const [w, s, e, n] = spans.get(c.iso3)!;
        const px = m.project([n, e]).x - m.project([n, w]).x, py = m.project([s, w]).y - m.project([n, w]).y;
        if (px < name.length * 6.6 * (LABEL_WIDTH[c.iso3] ?? 1) || py < 16) continue;
        const el = document.createElement("span"); el.textContent = name;
        L.marker(LABEL_AT[c.iso3] ?? at.get(c.iso3)!, { pane: "labels", interactive: false, keyboard: false, icon: L.divIcon({ className: "country-label", iconSize: [0, 0], html: el }) }).addTo(g);
      }
    };
    draw(); m.on("zoomend", draw);
    return () => { m.off("zoomend", draw); g.remove(); };
  }, [atlas, at, spans, lang]);

  // Coroplético
  useEffect(() => {
    const native = taxon ? new Set(nativeCountries(atlas, taxon).map((c) => c.iso3)) : null;
    const linked = new Set(selection?.type === "institution" ? atlas.institution.get(selection.id)!.supplied_countries_iso3 : []);
    const edge = theme === "dark" ? "#f3efe4" : "#17302f";
    const layer = L.geoJSON(atlas.geo, {
      style: (f) => {
        const iso = f!.properties.iso3 as string, c = atlas.country.get(iso)!;
        const on = (!autonomy.length || autonomy.includes(c.autonomy_status)) && (!native || native.has(iso));
        const strong = (selection?.type === "country" && selection.id === iso) || linked.has(iso);
        return { fillColor: FILL[theme][c.autonomy_status], fillOpacity: on ? 0.78 : 0.13, color: strong || native?.has(iso) ? edge : theme === "dark" ? "#1b2423" : "#ffffff", weight: strong ? 2.2 : native?.has(iso) ? 1.4 : 0.7, opacity: 1 };
      },
      onEachFeature: (f, l) => {
        const c = atlas.country.get(f.properties.iso3)!;
        l.bindTooltip(label(lang === "pt" ? c.name_pt : c.name, t(c.autonomy_status)), { sticky: true, className: "tip", direction: "top" });
        l.on("click", (e) => { L.DomEvent.stopPropagation(e); select.current({ type: "country", id: c.iso3 }); });
        l.on("mouseover", () => (l as L.Path).setStyle({ weight: 2.2, color: edge }));
        l.on("mouseout", () => layer.resetStyle(l));
      },
    }).addTo(map.current!);
    return () => { layer.remove(); };
  }, [atlas, theme, taxon, autonomy, selection, lang, t]);

  // Marcadores
  useEffect(() => {
    const m = map.current!;
    const g = new MarkerClusterGroup({
      maxClusterRadius: 30, showCoverageOnHover: false, spiderfyOnMaxZoom: true, clusterLabel: (c) => `${c.getChildCount()} ${t("institutions")}`,
      iconCreateFunction: (c) => L.divIcon({ className: "pin-wrap", iconSize: [34, 34], html: `<span class="pin-cluster">${c.getChildCount()}</span>` }),
    });
    for (const [id, coverage] of visible) {
      const i = atlas.institution.get(id)!, selected = selection?.type === "institution" && selection.id === id;
      const mk = L.marker(i.coordinates, { icon: markerIcon(i, coverage, selected), zIndexOffset: selected ? 1000 : 0 });
      mk.bindTooltip(label(i.short_name, `${t(i.sector)} · ${t(i.operational_status)}${coverage ? ` · ${t(coverage)}` : ""}`), { className: "tip", direction: "top", offset: [0, -12] });
      mk.on("add", () => mk.getElement()?.setAttribute("aria-label", `${i.short_name}, ${t(i.sector)}, ${t(i.operational_status)}`));
      mk.on("click", (e) => { L.DomEvent.stopPropagation(e); select.current({ type: "institution", id }); });
      g.addLayer(mk);
    }
    // O plugin 2.x é tipado para Leaflet 2; em execução ele também suporta o 1.9.
    const layer = g as unknown as L.Layer;
    m.addLayer(layer);
    return () => { m.removeLayer(layer); };
  }, [atlas, visible, selection, t]);

  // Rotas nos dois sentidos
  useEffect(() => {
    const g = routes.current!; g.clearLayers();
    if (!selection) return;
    const links = atlas.institutions.flatMap((i) => i.supply_links.map((l) => ({ i, l })))
      .filter(({ i, l }) => l.iso3 !== i.country_iso3 && (selection.type === "institution" ? i.id === selection.id : l.iso3 === selection.id));
    for (const { i, l } of links) {
      const to = at.get(l.iso3)!;
      const pts = arc(i.coordinates, to);
      L.polyline(pts, { pane: "routes", className: "route-casing", weight: 5, interactive: false }).addTo(g);
      L.polyline(pts, { pane: "routes", className: l.basis === "registration" ? "route route-registration" : "route", weight: 2.4, interactive: false }).addTo(g);
      L.circleMarker(to, { pane: "routes", className: "route-end", radius: 4.5, interactive: false }).addTo(g);
    }
    const focus = selection.type === "institution" ? [atlas.institution.get(selection.id)!.coordinates] : [at.get(selection.id)!];
    const all = L.latLngBounds([...focus, ...links.flatMap(({ i, l }) => [i.coordinates, at.get(l.iso3)!])]);
    const m = map.current!, side = window.innerWidth >= 1024;
    // Só reenquadra se algo ficou fora da área livre do painel.
    const view = m.getBounds();
    if (!view.contains(all) || links.length) m.fitBounds(all.pad(0.15), { maxZoom: Math.max(4, Math.min(m.getZoom(), 5)), paddingTopLeft: [40, 60], paddingBottomRight: side ? [60, 50] : [30, window.innerHeight * 0.5] });
  }, [atlas, at, selection]);

  return <div ref={box} className="h-full w-full" role="region" aria-label={t("mapLabel")} />;
}
