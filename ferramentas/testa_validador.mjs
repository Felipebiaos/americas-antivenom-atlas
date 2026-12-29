// Prova que validate_data.mjs reprova dados ruins: aplica cada erro numa cópia temporária e espera saída 1.
import { cpSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("..", import.meta.url));
const by = (d, k, v) => d.find((x) => x[k] === v);
const CASES = [
  ["ISO-3 inexistente", "countries", (d) => { d[0].iso3 = "XXX"; }],
  ["país duplicado", "countries", (d) => { d.push(d[1]); }],
  ["fornecedor faltando no país", "countries", (d) => { by(d, "iso3", "BRA").supplied_by_institution_ids.pop(); }],
  ["dependente marcado como produtor", "countries", (d) => { by(d, "iso3", "ECU").autonomy_status = "producer_exporter"; }],
  ["data impossível", "countries", (d) => { d[3].last_verified = "2026-13-40"; }],
  ["compra sem fabricante e sem fonte", "countries", (d) => { by(d, "iso3", "PRY").unattributed_supply[0].source_url = ""; }],
  ["setor fora da lista", "institutions", (d) => { d[0].sector = "publico"; }],
  ["rota para país desconhecido", "institutions", (d) => { d[0].supplied_countries_iso3.push("ZZZ"); }],
  ["registro sem fonte", "institutions", (d) => { d[0].source_urls = []; }],
  ["rota sem fonte", "institutions", (d) => { d[0].supply_links[1].source_url = ""; }],
  ["rota com soro de outro fabricante", "institutions", (d) => { by(d, "id", "cr-icp").supply_links[1].antivenom_ids = ["br-butantan-sab"]; }],
  ["rota com lista de soros vazia", "institutions", (d) => { by(d, "id", "cr-icp").supply_links[1].antivenom_ids = []; }],
  ["ano como texto", "institutions", (d) => { d[0].founded_year = "1901"; }],
  ["soro de instituição inexistente", "antivenoms", (d) => { d[0].institution_id = "nope"; }],
  ["espécie no pool e na cobertura cruzada", "antivenoms", (d) => { d[0].immunizing_pool.push("Bothrops atrox"); }],
  ["formato de anticorpo inválido", "antivenoms", (d) => { d[0].antibody_format = "IgM"; }],
  ["pool vazio sem aviso", "antivenoms", (d) => { d[0].immunizing_pool = []; }],
  ["bula sem URL", "antivenoms", (d) => { d[0].package_insert_url = "bula.pdf"; }],
];
const tmp = mkdtempSync(join(tmpdir(), "atlas-"));
let missed = 0;
try {
  mkdirSync(join(tmp, "ferramentas"));
  cpSync(join(root, "ferramentas/validate_data.mjs"), join(tmp, "ferramentas/validate_data.mjs"));
  for (const [name, file, breakIt] of CASES) {
    cpSync(join(root, "public/data"), join(tmp, "public/data"), { recursive: true });
    const p = join(tmp, `public/data/${file}.json`), d = JSON.parse(readFileSync(p, "utf8"));
    breakIt(d); writeFileSync(p, JSON.stringify(d));
    const r = spawnSync(process.execPath, [join(tmp, "ferramentas/validate_data.mjs")], { encoding: "utf8" });
    if (r.status !== 1 || !r.stderr.startsWith("✗")) { console.error(`✗ passou sem ser detectado: ${name}`); missed++; }
  }
} finally { rmSync(tmp, { recursive: true, force: true }); }
if (missed) process.exit(1);
console.log(`✓ Validador reprovou os ${CASES.length} erros de teste.`);
