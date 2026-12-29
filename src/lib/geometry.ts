import type { AmericasGeo } from "./data";

type LL = [number, number];

/** Centroide do maior polígono de cada território: ponto de chegada das rotas. */
export function anchors(geo: AmericasGeo): Map<string, LL> {
  const out = new Map<string, LL>();
  for (const f of geo.features) {
    let best = 0, at: LL = [0, 0];
    for (const poly of f.geometry.coordinates) {
      const r = poly[0]; let a = 0, x = 0, y = 0;
      for (let i = 0; i < r.length - 1; i++) { const k = r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1]; a += k; x += (r[i][0] + r[i + 1][0]) * k; y += (r[i][1] + r[i + 1][1]) * k; }
      if (Math.abs(a) > best) { best = Math.abs(a); at = [y / (3 * a), x / (3 * a)]; }
    }
    out.set(f.properties.iso3, at);
  }
  return out;
}

/** [oeste, sul, leste, norte] do maior polígono: diz se o nome do país cabe no mapa. */
export function mainlandBounds(geo: AmericasGeo): Map<string, [number, number, number, number]> {
  return new Map(geo.features.map((f) => {
    const boxes = f.geometry.coordinates.map(([r]) => { const x = r.map((p) => p[0]), y = r.map((p) => p[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)] as [number, number, number, number]; });
    return [f.properties.iso3, boxes.reduce((a, b) => ((b[2] - b[0]) * (b[3] - b[1]) > (a[2] - a[0]) * (a[3] - a[1]) ? b : a))];
  }));
}

/** Curva de Bézier quadrática, sempre arqueada para o mesmo lado do sentido da rota. */
export function arc([la1, lo1]: LL, [la2, lo2]: LL, steps = 40): LL[] {
  const dx = lo2 - lo1, dy = la2 - la1, bend = 0.18;
  const cx = (lo1 + lo2) / 2 - dy * bend, cy = (la1 + la2) / 2 + dx * bend;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps, u = 1 - t;
    return [u * u * la1 + 2 * u * t * cy + t * t * la2, u * u * lo1 + 2 * u * t * cx + t * t * lo2];
  });
}
