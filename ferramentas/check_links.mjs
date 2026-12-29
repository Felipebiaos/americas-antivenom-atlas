// Verifica em paralelo todas as URLs do dataset. Não falha o build: alguns órgãos bloqueiam robôs (403/timeout) mesmo com a página no ar.
import { readFileSync } from "node:fs";
const load = (n) => JSON.parse(readFileSync(new URL(`../public/data/${n}.json`, import.meta.url), "utf8"));
const urls = new Set();
const walk = (v) => { if (typeof v === "string") { if (/^https?:\/\//.test(v)) urls.add(v); } else if (v && typeof v === "object") Object.values(v).forEach(walk); };
["countries", "institutions", "antivenoms"].forEach((n) => walk(load(n)));
const queue = [...urls], bad = [];
const worker = async () => { for (let u; (u = queue.pop()); ) {
  let r; try { const x = await fetch(u, { signal: AbortSignal.timeout(12000), headers: { "user-agent": "Mozilla/5.0 (compatible; atlas-link-check)" } }); r = x.status; x.body?.cancel(); } catch (e) { r = e.cause?.code ?? e.name; }
  if (r !== 200) bad.push(`${r}  ${u}`);
} };
await Promise.all(Array.from({ length: 12 }, worker));
console.log(`${urls.size - bad.length}/${urls.size} responderam 200.`); if (bad.length) console.log("Conferir à mão:\n" + bad.sort().join("\n"));
